'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LayoutDashboard, ArrowRight, ShieldCheck, Zap, Globe } from "lucide-react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Optional: Auto-redirect to dashboard after a short delay or based on session
    // const timer = setTimeout(() => router.push("/payments"), 3000);
    // return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-black text-white selection:bg-orange-500/30">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-600/5 blur-[120px] rounded-full" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 border-b border-white/5 bg-black/50 backdrop-blur-xl px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center font-bold text-black italic">
            N
          </div>
          <span className="text-xl font-bold tracking-tight">NARIK PAY</span>
        </div>
        <button 
          onClick={() => router.push("/payments")}
          className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-full font-medium hover:bg-zinc-200 transition-all active:scale-95"
        >
          Merchant Portal <ArrowRight className="w-4 h-4" />
        </button>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 flex flex-col items-center justify-center pt-24 pb-32 px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-sm font-medium mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <Globe className="w-3.h-3" /> Live on Monad Testnet
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
          The Non-Custodial <br /> Payment Layer for Monad
        </h1>
        
        <p className="max-w-2xl text-zinc-400 text-lg md:text-xl mb-12 leading-relaxed">
          Accept one-time payments and recurring subscriptions directly in your wallet. 
          No middleman, no custody, just pure Web3 excellence.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-24">
          <button 
            onClick={() => router.push("/payments")}
            className="h-14 px-8 bg-white text-black rounded-xl font-bold text-lg hover:scale-[1.02] transition-all active:scale-95 flex items-center gap-3 shadow-[0_0_40px_rgba(255,255,255,0.15)]"
          >
            Launch Dashboard <LayoutDashboard className="w-5 h-5" />
          </button>
          <a 
            href="https://github.com/monad-narik-pay" 
            target="_blank"
            className="h-14 px-8 border border-white/10 rounded-xl font-bold text-lg hover:bg-white/5 transition-all flex items-center gap-3"
          >
            Read the Docs
          </a>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
          {[
            {
              icon: <ShieldCheck className="w-6 h-6 text-orange-500" />,
              title: "Non-Custodial",
              desc: "Payments go directly from customer to merchant. We never touch your funds."
            },
            {
              icon: <Zap className="w-6 h-6 text-orange-500" />,
              title: "Recurring Autopay",
              desc: "First of its kind recurring billing engine on Monad with decentralized execution."
            },
            {
              icon: <div className="w-6 h-6 border-2 border-orange-500 rounded-full flex items-center justify-center text-[10px] font-bold text-orange-500 italic">M</div>,
              title: "Optimized for Monad",
              desc: "Leveraging Monad's high performance for sub-second subscription management."
            }
          ].map((f, i) => (
            <div key={i} className="p-8 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm text-left hover:border-orange-500/30 transition-all group">
              <div className="mb-6 p-3 rounded-2xl bg-white/5 w-fit group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{f.title}</h3>
              <p className="text-zinc-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:row items-center justify-between gap-8">
          <div className="flex items-center gap-2 opacity-50">
            <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center font-bold text-black text-[10px] italic">
              N
            </div>
            <span className="text-sm font-bold tracking-tight">NARIK PAY</span>
          </div>
          <p className="text-zinc-500 text-sm italic">
            Built for the Monad Ecosystem. Phase 5 Integration Complete.
          </p>
        </div>
      </footer>
    </div>
  );
}
