"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { 
  useAccount, 
  useWriteContract, 
  useWaitForTransactionReceipt 
} from "wagmi";
import { parseUnits } from "viem";
import { 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ArrowRight,
  ShieldCheck 
} from "lucide-react";
import { PAYMENT_GATEWAY_ADDR, MOCK_USDC, MOCK_USDT, GATEWAY_ABI, ERC20_ABI, NATIVE_TOKEN } from "@/lib/constants";

export default function CheckoutPage() {
  const { sessionId } = useParams();
  const { isConnected, address } = useAccount();
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  
  const { writeContractAsync } = useWriteContract();

  useEffect(() => {
    setMounted(true);
    const fetchSession = async () => {
      const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      try {
        const res = await fetch(`${backendUrl}/api/sessions/${sessionId}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || data.error || "Failed to fetch session");
        }
        setSession(data);
      } catch (err: any) {
        console.error("Failed to fetch session", err);
        setErrorMsg(err.message || "Something went wrong");
        setStatus("error");
      } finally {
        setLoading(false);
      }
    };
    if (sessionId) fetchSession();
  }, [sessionId]);

  if (!mounted || loading) return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading checkout...</div>;
  if (!session) return <div className="min-h-screen flex items-center justify-center text-red-500">Session not found</div>;

  const handlePay = async () => {
    if (!session?.merchantWallet) {
      alert("Merchant settlement address is missing. Please contact the merchant.");
      return;
    }

    setStatus("pending");
    try {
      const isNative = session.token === "MONAD";
      let tokenAddr = NATIVE_TOKEN;
      if (session.token === "USDC") tokenAddr = MOCK_USDC;
      if (session.token === "USDT") tokenAddr = MOCK_USDT;
      
      const amountRaw = parseUnits(session.amount || "0", 18);

      if (!isNative) {
        // Approve ERC20
        await writeContractAsync({
          address: (tokenAddr || MOCK_USDC) as `0x${string}`,
          abi: ERC20_ABI,
          functionName: "approve",
          args: [PAYMENT_GATEWAY_ADDR as `0x${string}`, amountRaw],
        });
      }

      // Pay
      const tx = await writeContractAsync({
        address: PAYMENT_GATEWAY_ADDR as `0x${string}`,
        abi: GATEWAY_ABI,
        functionName: "pay",
        args: [session.merchantWallet as `0x${string}`, amountRaw, tokenAddr as `0x${string}`],
        value: isNative ? amountRaw : undefined,
      });

      console.log("Transaction Hash:", tx);
      setStatus("success");
    } catch (err) {
      console.error("Payment failed", err);
      setStatus("error");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto my-12 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl"
    >
      <div className="p-8 border-b border-slate-800 bg-slate-900/50">
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-slate-400 text-sm mb-1">{session.merchantName || "Monad Merchant"}</p>
            <h1 className="text-2xl font-bold">{session.label || "Payment Request"}</h1>
          </div>
          <div className="bg-blue-600/10 text-blue-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            Checkout
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-extrabold tracking-tight">{session.amount}</span>
          <span className="text-xl text-slate-400 font-medium">{session.token}</span>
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
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Network</span>
                  <span className="text-slate-200 font-medium">Monad Testnet</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Merchant Wallet</span>
                  <span className="text-slate-200 font-mono text-xs">{session.merchantWallet?.slice(0, 10)}...{session.merchantWallet?.slice(-8)}</span>
                </div>
              </div>

              {!isConnected ? (
                <div className="flex justify-center py-4">
                  <ConnectButton />
                </div>
              ) : (
                <button 
                  onClick={handlePay}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  Pay Now
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              <div className="flex items-center justify-center gap-2 bg-slate-800/50 py-3 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-slate-400 font-medium tracking-tight">Secured by NarikPay Protocol</span>
              </div>
            </motion.div>
          )}

          {status === "pending" && (
            <motion.div 
              key="pending"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="py-12 flex flex-col items-center justify-center space-y-4"
            >
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
              <div className="text-center">
                <h3 className="text-xl font-bold">Processing Payment</h3>
                <p className="text-slate-500 text-sm">Approving token and sending transaction...</p>
              </div>
            </motion.div>
          )}

          {status === "success" && (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="py-12 flex flex-col items-center justify-center space-y-4"
            >
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold">Payment Success!</h3>
                <p className="text-slate-500 text-sm mb-6">Your order has been confirmed.</p>
              </div>
              <button 
                onClick={() => window.location.reload()}
                className="text-blue-500 font-medium text-sm pt-4 hover:underline"
              >
                Done
              </button>
            </motion.div>
          )}

          {status === "error" && (
             <motion.div 
              key="error"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="py-12 flex flex-col items-center justify-center space-y-4"
            >
              <AlertCircle className="w-12 h-12 text-red-500" />
              <div className="text-center">
                <h3 className="text-xl font-bold text-red-500">Payment Failed</h3>
                <p className="text-slate-500 text-sm">{errorMsg || "Something went wrong. Please try again."}</p>
              </div>
              <button 
                onClick={() => setStatus("idle")}
                className="bg-slate-800 px-6 py-2 rounded-xl text-sm font-medium"
              >
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
