"use client";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Bell, Search } from "lucide-react";

import { useState, useEffect } from "react";

export function Topbar() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-16 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-10" />;
  return (
    <div className="h-16 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-8">
      <div className="relative w-96 max-w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input 
          type="text" 
          placeholder="Search transactions..."
          className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 transition-all font-light"
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-900 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <div className="h-6 w-[1px] bg-slate-800 mx-2" />
        <ConnectButton accountStatus="full" showBalance={true} chainStatus="none" />
      </div>
    </div>
  );
}
