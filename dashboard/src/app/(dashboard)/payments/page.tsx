"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Copy, ExternalLink, QrCode, CreditCard, X } from "lucide-react";

export default function PaymentsPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLink, setNewLink] = useState({ label: "", amount: "", token: "MONAD" });
  const [merchant, setMerchant] = useState<any>(null);

  const fetchMerchant = async () => {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    try {
      const res = await fetch(`${backendUrl}/api/merchants/me`, {
        headers: {
          'Authorization': 'Bearer test-token' // Placeholder until real auth is added
        }
      });
      const data = await res.json();
      setMerchant(data);
      return data;
    } catch (err) {
      console.error("Failed to fetch merchant", err);
    }
  };

  const fetchSessions = async (mId?: string) => {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    const id = mId || merchant?.id;
    if (!id) return;

    try {
      const res = await fetch(`${backendUrl}/api/sessions`, {
        headers: {
          'x-api-key': merchant?.apiKey || 'test-key',
          'x-merchant-id': id
        }
      });
      const data = await res.json();
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch sessions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchant().then(m => {
      if (m) fetchSessions(m.id);
      else setLoading(false);
    });
  }, []);

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

    try {
      const res = await fetch(`${backendUrl}/api/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": merchant?.apiKey || "test-key",
          "x-merchant-id": merchant?.id,
        },
        body: JSON.stringify(newLink),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setNewLink({ label: "", amount: "", token: "MONAD" });
        fetchSessions();
      }
    } catch (err) {
      console.error("Failed to create link", err);
    }
  };

  if (loading) return <div className="p-8 text-slate-400">Loading payment links...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payment Links</h1>
          <p className="text-slate-400">Create and manage one-time payment links for your customers.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Link
        </button>
      </div>

      <div className="grid gap-4">
        {sessions.length === 0 ? (
          <div className="p-12 text-center border border-slate-800 rounded-3xl bg-slate-900/50">
            <p className="text-slate-500">No payment links found. Create one to get started!</p>
          </div>
        ) : (
          sessions.map((session, i) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl border border-slate-800 bg-slate-900/50 flex items-center justify-between group hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{session.label || "Untitled Payment"}</h3>
                  <p className="text-sm text-slate-500">Created on {new Date(session.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-center gap-12">
                <div className="text-right">
                  <p className="text-xl font-bold">{session.amount} {session.token}</p>
                  <p className="text-xs text-green-500 font-medium uppercase tracking-wider">{session.status}</p>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors" 
                    title="Copy Link"
                    onClick={() => {
                        const url = `${window.location.origin}/pay/${session.id}`;
                        navigator.clipboard.writeText(url);
                        alert("Link copied!");
                    }}
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors" title="Open Checkout">
                    <a href={`/pay/${session.id}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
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
              
              <h2 className="text-2xl font-bold mb-2">Create Payment Link</h2>
              <p className="text-slate-400 mb-8">Set the details for your one-time payment link.</p>

              <form onSubmit={handleCreateLink} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Label</label>
                  <input
                    type="text"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-colors"
                    placeholder="e.g. Workshop Ticket"
                    value={newLink.label}
                    onChange={e => setNewLink({...newLink, label: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-colors"
                      placeholder="0.00"
                      value={newLink.amount}
                      onChange={e => setNewLink({...newLink, amount: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Token</label>
                    <select
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-colors"
                      value={newLink.token}
                      onChange={e => setNewLink({...newLink, token: e.target.value})}
                    >
                      <option>MONAD</option>
                      <option>USDC</option>
                      <option>USDT</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg transition-all active:scale-[0.98]"
                >
                  Generate Link
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
