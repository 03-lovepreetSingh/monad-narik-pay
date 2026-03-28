"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  ArrowUpRight, 
  Users, 
  CreditCard, 
  Activity,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { cn } from "@/lib/utils";

export default function OverviewPage() {
  const [stats, setStats] = useState<any[]>([]);
  const [recentSales, setRecentSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [merchant, setMerchant] = useState<any>(null);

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

  const fetchOverview = async (mId?: string) => {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    const id = mId || merchant?.id;
    if (!id) return;
    
    try {
      // Fetch sessions as proxy for sales for now
      const res = await fetch(`${backendUrl}/api/sessions`, {
        headers: {
          'x-api-key': merchant?.apiKey || 'test-key',
          'x-merchant-id': id
        }
      });
      const sessions = await res.json();
      
      const successSales = Array.isArray(sessions) ? sessions.filter((s: any) => s.status === 'completed' || s.status === 'confirmed') : [];
      
      // Mocking stats based on real data
      const totalRev = successSales.reduce((acc: number, s: any) => acc + parseFloat(s.amount), 0);
      
      setStats([
        { name: "Total Revenue", value: `${totalRev.toFixed(2)} MONAD`, change: "+12.5%", trending: "up" },
        { name: "Active Subscriptions", value: "0", change: "0%", trending: "up" },
        { name: "Sales", value: successSales.length.toString(), change: "+5%", trending: "up" },
        { name: "Success Rate", value: sessions.length > 0 ? `${((successSales.length / sessions.length) * 100).toFixed(1)}%` : "0%", change: "0%", trending: "up" },
      ]);
      
      setRecentSales(successSales.slice(0, 5));
    } catch (err) {
      console.error("Failed to fetch overview", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchant().then(m => {
      if (m) fetchOverview(m.id);
      else setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8 text-slate-400">Loading overview...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-slate-400">Welcome back, here's what's happening with your store today.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2">
          <Activity className="w-4 h-4" />
          Live View
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm group hover:border-blue-500/50 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">{stat.name}</span>
              {stat.trending === "up" ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{stat.value}</span>
              <span className={cn(
                "text-xs font-medium",
                stat.trending === "up" ? "text-green-500" : "text-red-500"
              )}>
                {stat.change}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/50"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-semibold">Revenue Growth</h3>
            <select className="bg-slate-900 border border-slate-800 rounded-md text-sm px-2 py-1 outline-none">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { name: 'Mon', revenue: 0 },
                { name: 'Tue', revenue: 0 },
                { name: 'Wed', revenue: 0 },
                { name: 'Thu', revenue: 0 },
                { name: 'Fri', revenue: 0 },
                { name: 'Sat', revenue: 0 },
                { name: 'Sun', revenue: 0 },
              ]}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="p-6 rounded-2xl border border-slate-800 bg-slate-900/50 flex flex-col"
        >
          <h3 className="text-lg font-semibold mb-6">Recent Sales</h3>
          <div className="space-y-6 flex-1">
            {recentSales.length === 0 ? (
              <p className="text-center text-slate-500 py-12">No recent sales</p>
            ) : (
              recentSales.map((sale, i) => (
                <div key={sale.id} className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs uppercase">
                    {sale.label?.[0] || 'P'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{sale.label || "Payment"}</p>
                    <p className="text-xs text-slate-500 truncate">{new Date(sale.createdAt).toLocaleTimeString()}</p>
                  </div>
                  <div className="text-sm font-bold text-green-500">
                    +{sale.amount} {sale.token}
                  </div>
                </div>
              ))
            )}
          </div>
          <button className="mt-6 w-full py-2 text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors">
            View all transactions
          </button>
        </motion.div>
      </div>
    </div>
  );
}
