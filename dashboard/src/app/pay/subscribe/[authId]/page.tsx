"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useWriteContract } from "wagmi";
import { parseUnits } from "viem";
import { 
  CheckCircle2, 
  Loader2, 
  ArrowRight,
  ShieldCheck,
  Calendar,
  Lock,
  AlertCircle
} from "lucide-react";
import { SUBSCRIPTION_MANAGER_ADDR, MOCK_USDC, MOCK_USDT, ERC20_ABI } from "@/lib/constants";

export default function SubscribePage() {
  const { authId } = useParams(); // Note: in routes it's /pay/subscribe/[id] where id is DB id
  const { isConnected, address } = useAccount();
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [mounted, setMounted] = useState(false);
  const [sub, setSub] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [depositAmount, setDepositAmount] = useState<string>("0");

  const { writeContractAsync } = useWriteContract();
  const isNative = sub?.tokenAddress === "0x0000000000000000000000000000000000000000" || !sub?.tokenAddress;

  useEffect(() => {
    setMounted(true);
    const fetchSub = async () => {
      const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      try {
        const res = await fetch(`${backendUrl}/api/subscriptions/detail/${authId}`);
        const data = await res.json();
        setSub(data);
        if (data) {
           const initial = data.intervalSeconds <= 120 
            ? (parseFloat(data.amountPerPeriod) * 10).toString() 
            : data.amountPerPeriod;
          setDepositAmount(initial);
        }
      } catch (err) {
        console.error("Failed to fetch sub detail", err);
        setStatus("error");
      } finally {
        setLoading(false);
      }
    };
    if (authId) fetchSub();
  }, [authId]);

  if (!mounted || loading) return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading subscription...</div>;
  if (!sub) return <div className="min-h-screen flex items-center justify-center text-red-500">Subscription plan not found</div>;

  const handleSubscribe = async () => {
    setStatus("pending");
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    
    try {
      const amountPerPeriodRaw = parseUnits(sub.amountPerPeriod, 18);
      const maxTotalRaw = parseUnits(sub.maxTotal, 18);
      const tokenAddr = sub.tokenAddress || "0x0000000000000000000000000000000000000000";
      const isNative = tokenAddr === "0x0000000000000000000000000000000000000000";
      
      // 1. Approve (only for ERC20)
      if (!isNative) {
        await writeContractAsync({
          address: tokenAddr as `0x${string}`,
          abi: ERC20_ABI,
          functionName: "approve",
          args: [SUBSCRIPTION_MANAGER_ADDR as `0x${string}`, maxTotalRaw],
        });
      }

      // 2. Authorize on Contract
      const expiry = Math.floor(Date.now() / 1000) + (365 * 86400);

      await writeContractAsync({
        address: SUBSCRIPTION_MANAGER_ADDR as `0x${string}`,
        abi: [
          {
            "inputs": [
              { "internalType": "bytes32", "name": "authId", "type": "bytes32" },
              { "internalType": "address", "name": "merchant", "type": "address" },
              { "internalType": "address", "name": "token", "type": "address" },
              { "internalType": "uint256", "name": "amountPerPeriod", "type": "uint256" },
              { "internalType": "uint256", "name": "maxTotal", "type": "uint256" },
              { "internalType": "uint256", "name": "intervalSeconds", "type": "uint256" },
              { "internalType": "uint256", "name": "expiryTimestamp", "type": "uint256" }
            ],
            "name": "authorize",
            "outputs": [],
            "stateMutability": "payable",
            "type": "function"
          }
        ],
        functionName: "authorize",
        args: [
          sub.authId as `0x${string}`,
          sub.merchantWallet as `0x${string}`,
          tokenAddr as `0x${string}`,
          amountPerPeriodRaw,
          maxTotalRaw,
          BigInt(sub.intervalSeconds),
          BigInt(expiry)
        ],
        value: isNative ? parseUnits(depositAmount, 18) : undefined,
      });

      // 3. Confirm with Backend
      await fetch(`${backendUrl}/api/subscriptions/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authId: sub.authId,
          merchantId: sub.merchantId,
          payerAddress: address,
          signature: "0x_contract_authorized",
          amountPerPeriod: sub.amountPerPeriod,
          intervalSeconds: sub.intervalSeconds,
          maxTotal: sub.maxTotal,
          token: tokenAddr
        })
      });

      setStatus("success");
    } catch (err) {
      console.error("Subscription failed", err);
      setStatus("error");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md mx-auto my-12 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl"
    >
      <div className="p-1 w-full bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600" />
      
      <div className="p-8 border-b border-slate-800 bg-slate-900/50">
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-slate-400 text-sm mb-1">{sub.merchantName || "Monad Merchant"}</p>
            <h1 className="text-2xl font-bold">{sub.label || "Subscription Plan"}</h1>
          </div>
          <div className="bg-indigo-600/10 text-indigo-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            Subscribe
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-extrabold tracking-tight">{sub.amountPerPeriod} MONAD</span>
          <span className="text-xl text-slate-400 font-medium">
            / {sub.intervalSeconds < 60 ? `${sub.intervalSeconds}s` : sub.intervalSeconds < 3600 ? `${Math.round(sub.intervalSeconds / 60)}m` : `${Math.round(sub.intervalSeconds / 86400)}d`}
          </span>
        </div>
      </div>

      <div className="p-8 space-y-6">
        <AnimatePresence mode="wait">
          {status === "idle" && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="bg-slate-800/30 rounded-2xl p-4 border border-slate-800/50 space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium">Billed every {sub.intervalSeconds < 60 ? `${sub.intervalSeconds} seconds` : sub.intervalSeconds < 3600 ? `${Math.round(sub.intervalSeconds / 60)} minutes` : `${Math.round(sub.intervalSeconds / 86400)} days`}</p>
                    <p className="text-xs text-slate-500">First payment executed by keeper</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium">Max authorization: {sub.maxTotal} MONAD</p>
                    <p className="text-xs text-slate-500">Safety cap for subscription</p>
                  </div>
                </div>
              </div>

              {isNative && (
                <div className="bg-blue-600/5 border border-blue-500/20 rounded-2xl p-5 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400 font-medium">Initial Vault Deposit</span>
                    <span className="text-blue-400 font-bold uppercase text-[10px] tracking-widest bg-blue-500/10 px-2 py-0.5 rounded">Native MON</span>
                  </div>
                  <div className="relative">
                    <input 
                      type="number" 
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-lg font-bold focus:outline-none focus:border-blue-500/50 transition-colors"
                      step="0.01"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold uppercase">MON</div>
                  </div>
                  <p className="text-[10px] text-slate-500 text-center italic">
                    This deposit funds your vault. Recurring payments are pulled from here.
                  </p>
                </div>
              )}

              {!isConnected ? (
                <div className="flex justify-center py-4">
                  <ConnectButton />
                </div>
              ) : (
                <button 
                  onClick={handleSubscribe}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  Authorize Subscription
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              <p className="text-[10px] text-center text-slate-500 leading-relaxed uppercase tracking-widest font-semibold">
                Non-custodial. No funds held. Cancel anytime.
              </p>
              
              <div className="flex items-center justify-center gap-2 bg-slate-800/50 py-3 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-slate-400 font-medium tracking-tight">Secured by NarikPay Protocol</span>
              </div>
            </motion.div>
          )}

          {status === "pending" && (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
              <div className="text-center">
                <h3 className="text-xl font-bold">Authorizing Autopay</h3>
                <p className="text-slate-500 text-sm">Approving token and signing authorization...</p>
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold">Subscription Active!</h3>
                <p className="text-slate-500 text-sm mb-6">Payment will be automated on schedule.</p>
              </div>
              <button 
                onClick={() => window.location.reload()}
                className="px-8 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-medium transition-colors"
              >
                Done
              </button>
            </div>
          )}

          {status === "error" && (
             <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <AlertCircle className="w-12 h-12 text-red-500" />
              <div className="text-center">
                <h3 className="text-xl font-bold text-red-500">Subscription Failed</h3>
                <p className="text-slate-500 text-sm">Something went wrong. Please try again.</p>
              </div>
              <button 
                onClick={() => setStatus("idle")}
                className="bg-slate-800 px-6 py-2 rounded-xl text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
