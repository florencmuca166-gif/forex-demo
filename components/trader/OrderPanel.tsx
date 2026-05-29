"use client";

import { useEffect, useState } from "react";
import { useTradingContext } from "@/context/TradingContext";
import {
  INSTRUMENTS,
  LOT_OPTIONS,
  LEVERAGE_OPTIONS,
  CRYPTO_LOT_OPTIONS,
  formatCurrency,
} from "@/lib/mockData";
import { TrendingUp, TrendingDown, AlertCircle } from "lucide-react";

export default function OrderPanel() {
  const {
    activeSymbol,
    prices,
    placeOrder,
    freeMargin,
    marketMode,
    accent,
  } = useTradingContext();

  const lotOptions = marketMode === "CRYPTO" ? CRYPTO_LOT_OPTIONS : LOT_OPTIONS;

  const [lots, setLots] = useState(lotOptions[2]);
  const [leverage, setLeverage] = useState(100);
  const [lastAction, setLastAction] = useState<"BUY" | "SELL" | null>(null);

  // Reset lots and leverage when mode changes
  useEffect(() => {
    setLots(marketMode === "CRYPTO" ? CRYPTO_LOT_OPTIONS[2] : LOT_OPTIONS[2]);
    setLeverage(marketMode === "CRYPTO" ? 1 : 100);
  }, [marketMode]);

  const inst = INSTRUMENTS.find((i) => i.symbol === activeSymbol)!;
  const tick = prices[activeSymbol];

  const effectiveLeverage = marketMode === "CRYPTO" ? 1 : leverage;
  const requiredMargin = tick ? (tick.ask * lots * inst.contractSize) / effectiveLeverage : 0;
  const pipValue =
    inst.digits >= 4
      ? (0.0001 / (tick?.ask || 1)) * lots * inst.contractSize
      : lots * inst.contractSize * 0.01;

  const canTrade = freeMargin >= requiredMargin && requiredMargin > 0;

  function execute(direction: "BUY" | "SELL") {
    if (!canTrade) return;
    placeOrder(activeSymbol, direction, lots, effectiveLeverage);
    setLastAction(direction);
    setTimeout(() => setLastAction(null), 1500);
  }

  const volumeLabel = marketMode === "CRYPTO" ? "Amount" : "Volume (Lots)";

  return (
    <aside className="w-56 bg-slate-950 border-l border-slate-800 flex flex-col shrink-0">
      <div className="p-3 border-b border-slate-800">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">New Order</div>
        <div className="text-white font-bold text-sm mt-0.5">{activeSymbol}</div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Bid / Ask prices */}
        {tick && (
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 text-center">
              <div className="text-red-400 text-[10px] font-bold uppercase">Sell</div>
              <div className="text-white font-black font-mono text-sm mt-0.5">
                {tick.bid.toFixed(inst.digits)}
              </div>
            </div>
            <div className={`${accent.bg500_10} border ${accent.border500_30} rounded-lg p-2 text-center`}>
              <div className={`${accent.text400} text-[10px] font-bold uppercase`}>Buy</div>
              <div className="text-white font-black font-mono text-sm mt-0.5">
                {tick.ask.toFixed(inst.digits)}
              </div>
            </div>
          </div>
        )}

        {/* Volume / Amount */}
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
            {volumeLabel}
          </label>
          <select
            value={lots}
            onChange={(e) => setLots(Number(e.target.value))}
            className={`w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white focus:outline-none ${accent.searchFocus}`}
          >
            {lotOptions.map((l) => (
              <option key={l} value={l}>
                {marketMode === "CRYPTO" ? l : `${l} lot${l !== 1 ? "s" : ""}`}
              </option>
            ))}
          </select>
        </div>

        {/* Leverage — hidden in crypto mode */}
        {marketMode !== "CRYPTO" && (
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
              Leverage
            </label>
            <select
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className={`w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white focus:outline-none ${accent.searchFocus}`}
            >
              {LEVERAGE_OPTIONS.map((l) => (
                <option key={l} value={l}>
                  1:{l}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Trade details */}
        <div className="bg-slate-900/60 rounded-lg p-2.5 space-y-1.5 text-xs">
          {[
            ["Required Margin", formatCurrency(requiredMargin)],
            ["Pip Value", `~${formatCurrency(Math.abs(pipValue))}`],
            ["Contract Size", inst.contractSize.toLocaleString()],
            ["Spread", `${(tick ? tick.ask - tick.bid : 0).toFixed(inst.digits)}`],
          ].map(([label, value]) => (
            <div key={label as string} className="flex justify-between">
              <span className="text-slate-500">{label}</span>
              <span className="text-slate-300 font-mono">{value}</span>
            </div>
          ))}
        </div>

        {!canTrade && (
          <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2 text-xs text-amber-400">
            <AlertCircle size={12} />
            Insufficient margin
          </div>
        )}
      </div>

      {/* Buy / Sell buttons */}
      <div className="p-3 border-t border-slate-800 space-y-2">
        {lastAction && (
          <div className={`text-center text-xs font-bold py-1 rounded ${
            lastAction === "BUY"
              ? `${accent.bg500_20} ${accent.text400}`
              : "bg-red-500/20 text-red-400"
          }`}>
            {lastAction} order placed!
          </div>
        )}
        <button
          onClick={() => execute("BUY")}
          disabled={!canTrade}
          className={`w-full flex items-center justify-center gap-1.5 ${accent.btnBuy} disabled:text-white/30 text-black font-black py-2.5 rounded-lg text-xs transition-all duration-150`}
        >
          <TrendingUp size={13} /> BUY {lots}
        </button>
        <button
          onClick={() => execute("SELL")}
          disabled={!canTrade}
          className="w-full flex items-center justify-center gap-1.5 bg-red-500 hover:bg-red-400 disabled:bg-red-900 disabled:text-red-700 text-white font-black py-2.5 rounded-lg text-xs transition-all duration-150"
        >
          <TrendingDown size={13} /> SELL {lots}
        </button>
      </div>
    </aside>
  );
}
