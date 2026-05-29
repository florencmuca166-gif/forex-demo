"use client";

import { useState } from "react";
import {
  Settings2,
  Wifi,
  Cpu,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  Zap,
  Pause,
  RotateCcw,
  Skull,
  Unplug,
} from "lucide-react";
import { useTradingContext } from "@/context/TradingContext";

export default function DevControlPanel() {
  const [isOpen, setIsOpen] = useState(false);

  const {
    useLiveData,
    setUseLiveData,
    isOverridden,
    setIsOverridden,
    priceMultiplier,
    setPriceMultiplier,
    isFrozen,
    dataSourceStatus,
    triggerMarketEvent,
    marketMode,
    activeSymbol,
    triggerSymbolEvent,
    frozenSymbols,
    symbolOverrides,
  } = useTradingContext();

  const multiplierPct = Math.round((priceMultiplier - 1) * 100);
  const multiplierLabel =
    multiplierPct === 0 ? "0%" : multiplierPct > 0 ? `+${multiplierPct}%` : `${multiplierPct}%`;

  const statusDot =
    dataSourceStatus === "live"
      ? "bg-emerald-400"
      : dataSourceStatus === "error"
      ? "bg-red-400"
      : "bg-slate-500";
  const statusLabel =
    dataSourceStatus === "live" ? "Live" : dataSourceStatus === "error" ? "Error" : "Mock";

  const frozenList = Object.keys(frozenSymbols).filter((s) => frozenSymbols[s]);
  const overrideList = Object.entries(symbolOverrides).filter(([, m]) => m !== 1.0);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {isOpen && (
        <div className="w-72 rounded-xl border border-slate-700 bg-[#07111e] shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
            <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">
              Developer Controls
            </span>
            <span className="rounded px-1.5 py-0.5 bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold">
              DEV
            </span>
          </div>

          {/* Section 1: Data Source */}
          <div className="px-4 py-3 border-b border-slate-700/60">
            <div className="flex items-center gap-2 mb-2">
              <SlidersHorizontal size={12} className="text-slate-400" />
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                Data Source
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setUseLiveData(false)}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  !useLiveData
                    ? "bg-amber-500/20 border border-amber-500/40 text-amber-400"
                    : "bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-300"
                }`}
              >
                <Cpu size={12} />
                Mock Engine
              </button>
              <button
                onClick={() => setUseLiveData(true)}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  useLiveData
                    ? "bg-amber-500/20 border border-amber-500/40 text-amber-400"
                    : "bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-300"
                }`}
              >
                <Wifi size={12} />
                Live API
              </button>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <div className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
              <span className="text-xs text-slate-500">{statusLabel}</span>
              {isFrozen && (
                <span className="ml-auto text-xs text-red-400 font-medium">Feed frozen</span>
              )}
            </div>
          </div>

          {/* Section 2: Price Override */}
          <div className="px-4 py-3 border-b border-slate-700/60">
            <div className="flex items-center gap-2 mb-2">
              <SlidersHorizontal size={12} className="text-slate-400" />
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                Price Override
              </span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400">
                {isOverridden ? "Active" : "Inactive"}
              </span>
              <button
                onClick={() => setIsOverridden(!isOverridden)}
                className={`relative w-9 h-5 rounded-full transition-colors ${
                  isOverridden ? "bg-amber-500" : "bg-slate-700"
                }`}
                aria-label="Toggle price override"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                    isOverridden ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-500">Multiplier</span>
              <span
                className={`text-xs font-mono font-semibold ${
                  multiplierPct > 0
                    ? "text-emerald-400"
                    : multiplierPct < 0
                    ? "text-red-400"
                    : "text-slate-400"
                }`}
              >
                {multiplierLabel}
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.01}
              value={priceMultiplier}
              onChange={(e) => {
                setPriceMultiplier(parseFloat(e.target.value));
                setIsOverridden(true);
              }}
              className="w-full h-1 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #f59e0b ${((priceMultiplier - 0.5) / 1.5) * 100}%, #334155 ${((priceMultiplier - 0.5) / 1.5) * 100}%)`,
              }}
            />
            <div className="flex justify-between text-xs text-slate-600 mt-1">
              <span>−50%</span>
              <span>0%</span>
              <span>+100%</span>
            </div>
          </div>

          {/* Section 3: Market Events */}
          <div className={`px-4 py-3 ${marketMode === "CRYPTO" ? "border-b border-slate-700/60" : ""}`}>
            <div className="flex items-center gap-2 mb-2">
              <Zap size={12} className="text-slate-400" />
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                Market Events
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => triggerMarketEvent("crash")}
                className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <TrendingDown size={12} />
                Market Crash
              </button>
              <button
                onClick={() => triggerMarketEvent("squeeze")}
                className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
              >
                <TrendingUp size={12} />
                Short Squeeze
              </button>
              <button
                onClick={() => triggerMarketEvent("spike")}
                className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-colors"
              >
                <Zap size={12} />
                Price Spike
              </button>
              <button
                onClick={() => triggerMarketEvent("freeze")}
                className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium bg-slate-700/60 border border-slate-600 text-slate-300 hover:bg-slate-700 transition-colors"
              >
                <Pause size={12} />
                Freeze Feed
              </button>
              <button
                onClick={() => triggerMarketEvent("reset")}
                className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
              >
                <RotateCcw size={12} />
                Reset All
              </button>
            </div>
          </div>

          {/* Section 4: Crypto Events (only in CRYPTO mode) */}
          {marketMode === "CRYPTO" && (
            <div className="px-4 py-3">
              <div className="flex items-center gap-2 mb-2">
                <Zap size={12} className="text-purple-400" />
                <span className="text-xs font-medium text-purple-400 uppercase tracking-wide">
                  Crypto Events
                </span>
              </div>

              {/* Target badge */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-slate-500">Target:</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/30 text-purple-400">
                  {activeSymbol}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => triggerSymbolEvent("pump_dump", activeSymbol)}
                  className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                >
                  <TrendingUp size={12} />
                  Pump &amp; Dump
                </button>
                <button
                  onClick={() => triggerSymbolEvent("network_outage", activeSymbol)}
                  className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium bg-slate-700/60 border border-slate-600 text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  <Unplug size={12} />
                  Net Outage
                </button>
                <button
                  onClick={() => triggerSymbolEvent("rug_pull", activeSymbol)}
                  className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <Skull size={12} />
                  Rug Pull
                </button>
              </div>

              {/* Per-symbol status */}
              {(frozenList.length > 0 || overrideList.length > 0) && (
                <div className="mt-2 space-y-1">
                  {frozenList.map((sym) => (
                    <div key={sym} className="flex items-center gap-1.5 text-[10px]">
                      <div className="w-1 h-1 rounded-full bg-amber-400" />
                      <span className="text-slate-500 font-mono">{sym}</span>
                      <span className="text-amber-400 ml-auto">frozen</span>
                    </div>
                  ))}
                  {overrideList.map(([sym, m]) => (
                    <div key={sym} className="flex items-center gap-1.5 text-[10px]">
                      <div className="w-1 h-1 rounded-full bg-purple-400" />
                      <span className="text-slate-500 font-mono">{sym}</span>
                      <span className="text-purple-400 ml-auto font-mono">
                        ×{m.toFixed(3)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 bg-amber-500/20 border border-amber-500/40 text-amber-400 hover:bg-amber-500/30 transition-colors shadow-lg text-xs font-bold"
      >
        <Settings2 size={14} />
        DEV
      </button>
    </div>
  );
}
