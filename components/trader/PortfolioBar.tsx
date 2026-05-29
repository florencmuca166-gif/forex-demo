"use client";

import { useTradingContext } from "@/context/TradingContext";
import { formatCurrency } from "@/lib/mockData";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";
import Link from "next/link";

export default function PortfolioBar() {
  const {
    balance,
    equity,
    usedMargin,
    freeMargin,
    openPositions,
    marketMode,
    setMarketMode,
    accent,
  } = useTradingContext();
  const totalPnl = equity - balance;
  const isPositive = totalPnl >= 0;

  const metrics = [
    { label: "Balance",     value: formatCurrency(balance),    color: "text-white" },
    { label: "Equity",      value: formatCurrency(equity),     color: isPositive ? "text-emerald-400" : "text-red-400" },
    { label: "Open P&L",    value: (isPositive ? "+" : "") + formatCurrency(totalPnl), color: isPositive ? "text-emerald-400" : "text-red-400" },
    { label: "Used Margin", value: formatCurrency(usedMargin), color: "text-slate-300" },
    { label: "Free Margin", value: formatCurrency(freeMargin), color: freeMargin < 1000 ? "text-amber-400" : "text-slate-300" },
    { label: "Positions",   value: String(openPositions.length), color: "text-slate-300" },
  ];

  return (
    <header className="bg-slate-950 border-b border-slate-800 px-4 py-2 flex items-center justify-between shrink-0">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mr-4 shrink-0">
        <Activity size={18} className={accent.text400} />
        <span className="text-white font-black text-sm tracking-tight">
          NEX<span className={accent.text400}>TRADE</span>
        </span>
      </Link>

      {/* Market mode switcher */}
      <div className="flex items-center gap-1 mr-4 shrink-0">
        <button
          onClick={() => setMarketMode("FOREX")}
          className={`text-xs font-bold px-2.5 py-1 rounded transition-colors ${
            marketMode === "FOREX"
              ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400"
              : "bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-300"
          }`}
        >
          FX
        </button>
        <button
          onClick={() => setMarketMode("CRYPTO")}
          className={`text-xs font-bold px-2.5 py-1 rounded transition-colors ${
            marketMode === "CRYPTO"
              ? "bg-purple-500/20 border border-purple-500/40 text-purple-400"
              : "bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-300"
          }`}
        >
          ⬡ CRYPTO
        </button>
      </div>

      {/* Metrics */}
      <div className="flex items-center gap-1 overflow-x-auto flex-1">
        {metrics.map(({ label, value, color }) => (
          <div key={label} className="flex flex-col items-center px-3 py-0.5 border-r border-slate-800 last:border-0 shrink-0">
            <span className="text-slate-500 text-[10px] uppercase tracking-wider">{label}</span>
            <span className={`font-bold text-sm ${color}`}>{value}</span>
          </div>
        ))}
      </div>

      {/* Demo badge */}
      <div className="flex items-center gap-2 ml-4 shrink-0">
        {isPositive
          ? <TrendingUp size={14} className="text-emerald-400" />
          : <TrendingDown size={14} className="text-red-400" />}
        <span className="bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold px-2.5 py-1 rounded">
          DEMO
        </span>
      </div>
    </header>
  );
}
