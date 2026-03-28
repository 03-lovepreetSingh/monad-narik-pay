"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  CreditCard, 
  Repeat, 
  Settings, 
  Zap,
  ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";

const menuItems = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Payment Links", href: "/dashboard/payments", icon: CreditCard },
  { name: "Subscriptions", href: "/dashboard/subscriptions", icon: Repeat },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

import { useState, useEffect } from "react";

export function Sidebar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-64 h-screen border-r border-slate-800 bg-slate-950 flex flex-col p-4 fixed left-0 top-0" />;

  return (
    <div className="w-64 h-screen border-r border-slate-800 bg-slate-950 flex flex-col p-4 fixed left-0 top-0">
      <div className="flex items-center gap-2 px-2 py-4 mb-8">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Zap className="w-5 h-5 text-white fill-current" />
        </div>
        <span className="text-xl font-bold tracking-tight">NarikPay</span>
      </div>

      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group relative",
                isActive ? "bg-blue-600/10 text-blue-500" : "text-slate-400 hover:text-slate-100 hover:bg-slate-900"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive ? "text-blue-500" : "text-slate-400 group-hover:text-slate-100")} />
              <span className="font-medium">{item.name}</span>
              {isActive && (
                <motion.div 
                  layoutId="active-sidebar"
                  className="absolute left-0 w-1 h-6 bg-blue-600 rounded-r-full"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto p-4 bg-slate-900/50 rounded-xl border border-slate-800">
        <p className="text-xs text-slate-500 mb-1">Current Network</p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm font-medium">Monad Testnet</span>
        </div>
      </div>
    </div>
  );
}
