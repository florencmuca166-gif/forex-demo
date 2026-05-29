"use client";

import { useState } from "react";
import { useTradingContext } from "@/context/TradingContext";
import { formatCurrency, formatPrice, INSTRUMENTS } from "@/lib/mockData";
import { X } from "lucide-react";

export default function TradesTable() {
  const { openPositions, closedTrades, closePosition, prices } = useTradingContext();
  const [tab, setTab] = useState<"open" | "history">("open");

  return (
    <div className="h-44 bg-slate-950 border-t border-slate-800 flex flex-col shrink-0">
      {/* Tabs */}
      <div className="flex items-center gap-1 px-4 border-b border-slate-800 shrink-0">
        {[
          { key: "open", label: `Open Trades (${openPositions.length})` },
          { key: "history", label: `History (${closedTrades.length})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key as "open" | "history")}
            className={`text-xs px-3 py-2 border-b-2 transition-colors font-medium ${
              tab === key
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {tab === "open" ? (
          openPositions.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-600 text-xs">
              No open positions
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[10px] text-slate-500 uppercase tracking-wider">
                  {["Symbol", "Dir", "Lots", "Open Price", "Current", "P&L", "Opened", ""].map((h) => (
                    <th key={h} className="px-3 py-1.5 text-left font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {openPositions.map((pos) => {
                  const inst = INSTRUMENTS.find((i) => i.symbol === pos.symbol)!;
                  const tick = prices[pos.symbol];
                  const currentPrice = tick
                    ? pos.direction === "BUY" ? tick.bid : tick.ask
                    : pos.openPrice;
                  const isProfit = pos.pnl >= 0;
                  return (
                    <tr key={pos.id} className="border-t border-slate-800/50 hover:bg-slate-900/40 transition-colors">
                      <td className="px-3 py-1.5 font-bold text-slate-200">{pos.symbol}</td>
                      <td className={`px-3 py-1.5 font-bold ${pos.direction === "BUY" ? "text-emerald-400" : "text-red-400"}`}>
                        {pos.direction}
                      </td>
                      <td className="px-3 py-1.5 text-slate-300">{pos.lots}</td>
                      <td className="px-3 py-1.5 font-mono text-slate-300">
                        {formatPrice(pos.openPrice, inst.digits)}
                      </td>
                      <td className="px-3 py-1.5 font-mono text-slate-300">
                        {formatPrice(currentPrice, inst.digits)}
                      </td>
                      <td className={`px-3 py-1.5 font-mono font-bold ${isProfit ? "text-emerald-400" : "text-red-400"}`}>
                        {isProfit ? "+" : ""}{formatCurrency(pos.pnl)}
                      </td>
                      <td className="px-3 py-1.5 text-slate-500">
                        {pos.openTime.toLocaleTimeString()}
                      </td>
                      <td className="px-3 py-1.5">
                        <button
                          onClick={() => closePosition(pos.id)}
                          className="text-slate-500 hover:text-red-400 transition-colors"
                          title="Close position"
                        >
                          <X size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : (
          closedTrades.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-600 text-xs">
              No trade history
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[10px] text-slate-500 uppercase tracking-wider">
                  {["Symbol", "Dir", "Lots", "Open", "Close", "P&L", "Closed At"].map((h) => (
                    <th key={h} className="px-3 py-1.5 text-left font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {closedTrades.map((t) => {
                  const inst = INSTRUMENTS.find((i) => i.symbol === t.symbol)!;
                  const isProfit = t.pnl >= 0;
                  return (
                    <tr key={t.id} className="border-t border-slate-800/50">
                      <td className="px-3 py-1.5 font-bold text-slate-200">{t.symbol}</td>
                      <td className={`px-3 py-1.5 font-bold ${t.direction === "BUY" ? "text-emerald-400" : "text-red-400"}`}>
                        {t.direction}
                      </td>
                      <td className="px-3 py-1.5 text-slate-300">{t.lots}</td>
                      <td className="px-3 py-1.5 font-mono text-slate-300">{formatPrice(t.openPrice, inst.digits)}</td>
                      <td className="px-3 py-1.5 font-mono text-slate-300">{formatPrice(t.closePrice, inst.digits)}</td>
                      <td className={`px-3 py-1.5 font-mono font-bold ${isProfit ? "text-emerald-400" : "text-red-400"}`}>
                        {isProfit ? "+" : ""}{formatCurrency(t.pnl)}
                      </td>
                      <td className="px-3 py-1.5 text-slate-500">{t.closeTime.toLocaleTimeString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        )}
      </div>
    </div>
  );
}
