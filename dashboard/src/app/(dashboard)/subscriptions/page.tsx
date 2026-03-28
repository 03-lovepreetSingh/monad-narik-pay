"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Repeat, User, Calendar, MoreVertical, Plus, X } from "lucide-react";

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [merchant, setMerchant] = useState<any>(null);
  const [newSub, setNewSub] = useState({ 
    amountPerPeriod: "", 
    intervalSeconds: "2592000", // 30 days
    label: "" 
  });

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
      return data;
    } catch (err) {
      console.error("Failed to fetch merchant", err);
    }
  };

  const fetchSubscriptions = async (mId?: string) => {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    const id = mId || merchant?.id;
    if (!id) return;

    try {
      const res = await fetch(`${backendUrl}/api/subscriptions`, {
        headers: {
          'x-api-key': merchant?.apiKey || 'test-key',
          'x-merchant-id': id
        }
      });
      const data = await res.json();
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch subscriptions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchant().then(m => {
      if (m) fetchSubscriptions(m.id);
      else setLoading(false);
    });
  }, []);

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    
    try {
      const res = await fetch(`${backendUrl}/api/subscriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": merchant?.apiKey || "test-key",
          "x-merchant-id": merchant?.id,
        },
        body: JSON.stringify({
          ...newSub,
          intervalSeconds: parseInt(newSub.intervalSeconds)
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setNewSub({ amountPerPeriod: "", intervalSeconds: "2592000", label: "" });
        fetchSubscriptions();
      }
    } catch (err) {
      console.error("Failed to create subscription", err);
    }
  };

  if (loading) return <div className="p-8 text-slate-400">Loading subscriptions...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subscriptions</h1>
          <p className="text-slate-400">Monitor and manage your recurring revenue streams.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Subscription
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-widest">Customer</th>
              <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-widest">Plan</th>
              <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-widest">Status</th>
              <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-widest">Last Payment</th>
              <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-widest text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-12 text-center text-slate-500">No subscriptions found.</td>
              </tr>
            ) : (
              subscriptions.map((sub, i) => (
                <motion.tr 
                  key={sub.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group hover:bg-slate-800/30 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-600/10 flex items-center justify-center">
                        <User className="w-4 h-4 text-indigo-500" />
                      </div>
                      <span className="font-medium text-sm">{sub.payerAddress?.slice(0, 6)}...{sub.payerAddress?.slice(-4) || 'Pending'}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="text-sm font-bold">{sub.amountPerPeriod} MONAD</p>
                      <p className="text-xs text-slate-500">
                        {sub.intervalSeconds < 60 
                          ? `${sub.intervalSeconds} seconds`
                          : sub.intervalSeconds < 3600 
                            ? `${Math.round(sub.intervalSeconds / 60)} minutes` 
                            : `${Math.round(sub.intervalSeconds / 86400)} days`}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-500 uppercase">
                      {sub.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3" />
                      {sub.lastPaidAt ? new Date(sub.lastPaidAt).toLocaleDateString() : "Never"}
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => {
                        const url = `${window.location.origin}/pay/subscribe/${sub.id}`;
                        navigator.clipboard.writeText(url);
                        alert("Link copied to clipboard!");
                      }}
                      className="text-indigo-500 hover:text-indigo-400 font-medium text-sm mr-4"
                    >
                      Copy Link
                    </button>
                    <button className="text-slate-500 hover:text-slate-100 transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 relative"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h2 className="text-2xl font-bold mb-2">New Subscription</h2>
              <p className="text-slate-400 mb-8">Create a recurring billing plan for your users.</p>

              <form onSubmit={handleCreateSubscription} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Label</label>
                  <input
                    type="text"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-colors"
                    placeholder="e.g. Pro Plan"
                    value={newSub.label}
                    onChange={e => setNewSub({...newSub, label: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Amount (MONAD)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-colors"
                      placeholder="0.00"
                      value={newSub.amountPerPeriod}
                      onChange={e => setNewSub({...newSub, amountPerPeriod: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Interval</label>
                    <select
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-colors"
                      value={newSub.intervalSeconds}
                      onChange={e => setNewSub({...newSub, intervalSeconds: e.target.value})}
                    >
                      <option value="30">30 Seconds (Ultra-Fast)</option>
                      <option value="120">2 Minutes (Testing)</option>
                      <option value="86400">Daily</option>
                      <option value="604800">Weekly</option>
                      <option value="2592000">Monthly</option>
                      <option value="31536000">Yearly</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold text-lg transition-all active:scale-[0.98]"
                >
                  Create Plan
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
