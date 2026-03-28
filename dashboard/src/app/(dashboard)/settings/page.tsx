"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Key, Globe, Copy, RefreshCw, Save, Coins } from "lucide-react";
import { useAccount, useWriteContract } from "wagmi";
import { parseUnits } from "viem";
import { MOCK_USDC, MOCK_USDT, ERC20_ABI } from "@/lib/constants";

export default function SettingsPage() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const [merchant, setMerchant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [minting, setMinting] = useState<string | null>(null);

  const fetchMerchant = async () => {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    try {
      const res = await fetch(`${backendUrl}/api/merchants/me`, {
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });
      const data = await res.json();
      setMerchant(data);
      setWebhookUrl(data.webhookUrl || "");
    } catch (err) {
      console.error("Failed to fetch merchant settings", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchant();
  }, []);

  const handleMint = async (token: 'USDC' | 'USDT') => {
    if (!isConnected || !address) {
      alert("Please connect your wallet first");
      return;
    }
    setMinting(token);
    try {
      const tokenAddress = token === 'USDC' ? MOCK_USDC : MOCK_USDT;
      await writeContractAsync({
        address: tokenAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: 'mint',
        args: [address, parseUnits('1000', 18)],
      });
      alert(`Successfully requested 1,000 ${token}! It will arrive in your wallet shortly.`);
    } catch (err) {
      console.error("Mint error:", err);
      alert("Minting failed. Make sure you are on Monad Testnet.");
    } finally {
      setMinting(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    try {
      const res = await fetch(`${backendUrl}/api/merchants/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": merchant?.apiKey || "test-key",
          "x-merchant-id": merchant?.id
        },
        body: JSON.stringify({ webhookUrl })
      });
      if (res.ok) {
        alert("Settings updated successfully!");
        fetchMerchant();
      } else {
        alert("Failed to update settings.");
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const rotateKey = async () => {
    if (!confirm("Are you sure? This will invalidate your current API key immediately.")) return;
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    const newKey = "nk_" + Math.random().toString(36).substring(2, 15);
    try {
      const res = await fetch(`${backendUrl}/api/merchants/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": merchant?.apiKey || "test-key",
          "x-merchant-id": merchant?.id
        },
        body: JSON.stringify({ apiKey: newKey })
      });
      if (res.ok) {
        alert("API Key rotated!");
        fetchMerchant();
      }
    } catch (err) {
      console.error("Rotate error:", err);
    }
  };

  if (loading) return (
    <div className="p-8 text-slate-400">Loading settings...</div>
  );

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-slate-400">Manage your store credentials and integration endpoints.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-8 rounded-3xl border border-slate-800 bg-slate-900/50 space-y-8"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Key className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-semibold">API Credentials</h3>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest pl-1">Live API Key</label>
              <div className="flex gap-2">
                <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 font-mono text-sm text-slate-300 flex items-center justify-between overflow-hidden">
                  <span className="truncate mr-2">{merchant?.apiKey}</span>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(merchant?.apiKey || "");
                      alert("API Key copied!");
                    }}
                    className="text-slate-500 hover:text-slate-100 transition-colors shrink-0"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <button 
                  onClick={rotateKey}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 transition-colors flex items-center gap-2 shrink-0"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-4">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-semibold">Webhooks</h3>
              </div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest pl-1">Endpoint URL</label>
              <input 
                type="text" 
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://your-api.com/webhooks"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 transition-all"
              />
            </div>

            <button 
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 mt-4"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </motion.div>

        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-8 rounded-3xl border border-slate-800 bg-slate-900/50 space-y-6"
          >
            <div className="flex items-center gap-2 mb-2">
              <Coins className="w-5 h-5 text-purple-500" />
              <h3 className="text-lg font-semibold">Test Tokens</h3>
            </div>
            <p className="text-sm text-slate-400">
              Need tokens for testing? Mint MOCK USDC/USDT directly to your wallet for the Monad Testnet demo.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => handleMint('USDC')}
                disabled={!!minting}
                className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-3 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {minting === 'USDC' ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Mint USDC"}
              </button>
              <button 
                onClick={() => handleMint('USDT')}
                disabled={!!minting}
                className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-3 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {minting === 'USDT' ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Mint USDT"}
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-3xl border border-slate-800 bg-slate-900/50 space-y-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <h3 className="text-lg font-semibold">Integration Info</h3>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Merchant ID</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-300 truncate mr-2">{merchant?.id}</span>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(merchant?.id || "");
                      alert("Merchant ID copied!");
                    }}
                    className="text-blue-500 text-xs shrink-0 hover:underline"
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Settlement Wallet</p>
                <span className="text-xs font-mono text-slate-400 truncate block">{merchant?.walletAddress}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

