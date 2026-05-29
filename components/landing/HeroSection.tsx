"use client";

import Link from "next/link";
import { TrendingUp, ArrowRight, Zap, Shield, Globe } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#060a0f] min-h-screen flex items-center">
      {/* Animated grid background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.15) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center">
        {/* Left: Copy */}
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 text-emerald-400 text-sm font-medium mb-6">
            <Zap size={14} /> Live Demo — No Real Money Required
          </div>

          <h1 className="text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
            Trade Forex &amp; CFDs
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Like a Pro
            </span>
          </h1>

          <p className="text-slate-400 text-lg mb-10 max-w-xl leading-relaxed">
            Access 12+ instruments including Forex, Gold, Indices, and Crypto.
            Tight spreads, real-time charts, and professional order execution —
            all in your browser.
          </p>

          <div className="flex flex-wrap gap-4 mb-12">
            <Link
              href="/trader"
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-8 py-3.5 rounded-lg transition-all duration-200 text-sm"
            >
              Open Demo Account <ArrowRight size={16} />
            </Link>
            <a
              href="#account-types"
              className="inline-flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-300 font-medium px-8 py-3.5 rounded-lg transition-all duration-200 text-sm"
            >
              View Account Types
            </a>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-6">
            {[
              { label: "Instruments", value: "12+" },
              { label: "Max Leverage", value: "1:500" },
              { label: "Demo Balance", value: "$10,000" },
            ].map(({ label, value }) => (
              <div key={label}>
                <div className="text-2xl font-black text-white">{value}</div>
                <div className="text-slate-500 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Mock terminal card */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-emerald-400" size={18} />
              <span className="text-white font-semibold text-sm">EUR/USD</span>
              <span className="text-slate-500 text-xs">Live</span>
            </div>
            <span className="text-emerald-400 text-xs font-medium bg-emerald-400/10 px-2 py-0.5 rounded">
              +0.12%
            </span>
          </div>

          {/* Fake sparkline */}
          <div className="h-32 mb-4 relative overflow-hidden rounded-lg bg-slate-950/60">
            <svg viewBox="0 0 300 100" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,60 L20,55 L40,58 L60,45 L80,50 L100,38 L120,42 L140,35 L160,40 L180,30 L200,28 L220,32 L240,25 L260,20 L280,15 L300,12"
                stroke="#10b981"
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M0,60 L20,55 L40,58 L60,45 L80,50 L100,38 L120,42 L140,35 L160,40 L180,30 L200,28 L220,32 L240,25 L260,20 L280,15 L300,12 L300,100 L0,100 Z"
                fill="url(#lineGrad)"
              />
            </svg>
          </div>

          {/* Bid/Ask */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg p-3 text-center transition-colors">
              <div className="text-red-400 text-xs font-medium mb-0.5">SELL</div>
              <div className="text-white font-black text-xl">1.08221</div>
            </button>
            <button className="bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 rounded-lg p-3 text-center transition-colors">
              <div className="text-emerald-400 text-xs font-medium mb-0.5">BUY</div>
              <div className="text-white font-black text-xl">1.08233</div>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            {[
              { label: "Spread", value: "1.2 pips" },
              { label: "Margin", value: "0.20%" },
              { label: "Swap", value: "-0.52" },
            ].map(({ label, value }) => (
              <div key={label} className="bg-slate-800/60 rounded-lg p-2">
                <div className="text-slate-400">{label}</div>
                <div className="text-white font-medium mt-0.5">{value}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2">
            <Globe size={12} className="text-slate-500" />
            <span className="text-slate-500 text-xs">Demo mode — No real funds at risk</span>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#060a0f] to-transparent" />
    </section>
  );
}
