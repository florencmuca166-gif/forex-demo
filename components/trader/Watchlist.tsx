"use client";

import { useTradingContext } from "@/context/TradingContext";
import { useEffect, useRef, useState, useMemo } from "react";
import { Search } from "lucide-react";

export default function Watchlist() {
  const { prices, activeSymbol, setActiveSymbol, activeInstruments, accent } =
    useTradingContext();
  const [filter, setFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const prevPrices = useRef<Record<string, number>>({});
  const [flashMap, setFlashMap] = useState<Record<string, "up" | "down" | null>>({});

  // Derive category tabs from the current instrument set
  const categories = useMemo(() => {
    const unique = Array.from(new Set(activeInstruments.map((i) => i.category)));
    return ["All", ...unique];
  }, [activeInstruments]);

  // Reset filter when the instrument set changes (mode switch)
  useEffect(() => {
    setFilter("All");
  }, [activeInstruments]);

  // Flash animation on bid change
  useEffect(() => {
    const nextFlash: Record<string, "up" | "down" | null> = {};
    activeInstruments.forEach((inst) => {
      const tick = prices[inst.symbol];
      if (!tick) return;
      const prev = prevPrices.current[inst.symbol];
      if (prev !== undefined) {
        if (tick.bid > prev) nextFlash[inst.symbol] = "up";
        else if (tick.bid < prev) nextFlash[inst.symbol] = "down";
      }
      prevPrices.current[inst.symbol] = tick.bid;
    });
    if (Object.keys(nextFlash).length > 0) {
      setFlashMap(nextFlash);
      const t = setTimeout(() => setFlashMap({}), 400);
      return () => clearTimeout(t);
    }
  }, [prices, activeInstruments]);

  const filtered = activeInstruments.filter((inst) => {
    const matchCat = filter === "All" || inst.category === filter;
    const matchSearch =
      inst.symbol.toLowerCase().includes(search.toLowerCase()) ||
      inst.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <aside className="w-56 bg-slate-950 border-r border-slate-800 flex flex-col shrink-0">
      {/* Search */}
      <div className="p-3 border-b border-slate-800">
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className={`w-full bg-slate-900 border border-slate-800 rounded pl-7 pr-3 py-1.5 text-xs text-slate-300 placeholder-slate-600 focus:outline-none ${accent.searchFocus}`}
          />
        </div>
      </div>

      {/* Category filter */}
      <div className="flex gap-1 p-2 border-b border-slate-800 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`shrink-0 text-[10px] px-2 py-1 rounded font-medium transition-colors ${
              filter === cat ? accent.activeTab : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Instrument list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.map((inst) => {
          const tick = prices[inst.symbol];
          const flash = flashMap[inst.symbol];
          const isActive = inst.symbol === activeSymbol;

          return (
            <button
              key={inst.symbol}
              onClick={() => setActiveSymbol(inst.symbol)}
              className={`w-full flex items-center justify-between px-3 py-2.5 border-b border-slate-800/50 text-left transition-colors ${
                isActive ? accent.activeItem : "hover:bg-slate-900/60"
              } ${flash === "up" ? "flash-green" : flash === "down" ? "flash-red" : ""}`}
            >
              <div>
                <div className={`text-xs font-bold ${isActive ? accent.text400 : "text-slate-200"}`}>
                  {inst.symbol}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{inst.category}</div>
              </div>
              {tick && (
                <div className="text-right">
                  <div className={`text-xs font-mono font-bold ${
                    tick.direction === "up"
                      ? "text-emerald-400"
                      : tick.direction === "down"
                      ? "text-red-400"
                      : "text-slate-300"
                  }`}>
                    {tick.bid.toFixed(inst.digits)}
                  </div>
                  <div className={`text-[10px] font-mono ${
                    tick.changePercent >= 0 ? "text-emerald-500" : "text-red-500"
                  }`}>
                    {tick.changePercent >= 0 ? "+" : ""}{tick.changePercent.toFixed(2)}%
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
