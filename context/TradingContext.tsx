"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { priceEngine, PriceTick } from "@/lib/priceEngine";
import {
  INSTRUMENTS,
  FOREX_INSTRUMENTS,
  CRYPTO_INSTRUMENTS,
  STARTING_BALANCE,
  Instrument,
} from "@/lib/mockData";

export interface Position {
  id: string;
  symbol: string;
  direction: "BUY" | "SELL";
  lots: number;
  openPrice: number;
  openTime: Date;
  pnl: number;
}

export interface ClosedTrade {
  id: string;
  symbol: string;
  direction: "BUY" | "SELL";
  lots: number;
  openPrice: number;
  closePrice: number;
  openTime: Date;
  closeTime: Date;
  pnl: number;
}

export type AccentConfig = {
  text400: string;
  bg500_10: string;
  bg500_20: string;
  border500_30: string;
  border500_40: string;
  activeItem: string;
  activeTab: string;
  btnBuy: string;
  searchFocus: string;
  chartUp: string;
  chartLine: string;
  chartAreaTop: string;
  chartAreaBottom: string;
};

// These objects are defined at module level so Tailwind's scanner sees every
// complete class string literal and includes them in the CSS build output.
const FOREX_ACCENT: AccentConfig = {
  text400:         "text-emerald-400",
  bg500_10:        "bg-emerald-500/10",
  bg500_20:        "bg-emerald-500/20",
  border500_30:    "border-emerald-500/30",
  border500_40:    "border-emerald-500/40",
  activeItem:      "bg-emerald-500/10 border-l-2 border-l-emerald-500",
  activeTab:       "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30",
  btnBuy:          "bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-900",
  searchFocus:     "focus:border-emerald-500/50",
  chartUp:         "#10b981",
  chartLine:       "#10b981",
  chartAreaTop:    "rgba(16,185,129,0.25)",
  chartAreaBottom: "rgba(16,185,129,0)",
};

const CRYPTO_ACCENT: AccentConfig = {
  text400:         "text-purple-400",
  bg500_10:        "bg-purple-500/10",
  bg500_20:        "bg-purple-500/20",
  border500_30:    "border-purple-500/30",
  border500_40:    "border-purple-500/40",
  activeItem:      "bg-purple-500/10 border-l-2 border-l-purple-500",
  activeTab:       "bg-purple-500/20 text-purple-400 border border-purple-500/30",
  btnBuy:          "bg-purple-500 hover:bg-purple-400 disabled:bg-purple-900",
  searchFocus:     "focus:border-purple-500/50",
  chartUp:         "#a855f7",
  chartLine:       "#a855f7",
  chartAreaTop:    "rgba(168,85,247,0.25)",
  chartAreaBottom: "rgba(168,85,247,0)",
};

interface TradingContextValue {
  balance: number;
  equity: number;
  usedMargin: number;
  freeMargin: number;
  openPositions: Position[];
  closedTrades: ClosedTrade[];
  prices: Record<string, PriceTick>;
  activeSymbol: string;
  setActiveSymbol: (s: string) => void;
  placeOrder: (symbol: string, direction: "BUY" | "SELL", lots: number, leverage: number) => void;
  closePosition: (id: string) => void;
  // Dev panel
  useLiveData: boolean;
  setUseLiveData: (v: boolean) => void;
  isOverridden: boolean;
  setIsOverridden: (v: boolean) => void;
  priceMultiplier: number;
  setPriceMultiplier: (v: number) => void;
  isFrozen: boolean;
  dataSourceStatus: "mock" | "live" | "error";
  triggerMarketEvent: (event: "crash" | "squeeze" | "spike" | "freeze" | "reset") => void;
  // Market mode
  marketMode: "FOREX" | "CRYPTO";
  setMarketMode: (mode: "FOREX" | "CRYPTO") => void;
  activeInstruments: Instrument[];
  accent: AccentConfig;
  frozenSymbols: Record<string, boolean>;
  symbolOverrides: Record<string, number>;
  triggerSymbolEvent: (
    event: "pump_dump" | "rug_pull" | "network_outage",
    symbol: string
  ) => void;
}

const TradingContext = createContext<TradingContextValue | null>(null);

export function TradingProvider({ children }: { children: React.ReactNode }) {
  const [balance, setBalance] = useState(STARTING_BALANCE);
  const [openPositions, setOpenPositions] = useState<Position[]>([]);
  const [closedTrades, setClosedTrades] = useState<ClosedTrade[]>([]);
  const [prices, setPrices] = useState<Record<string, PriceTick>>(() =>
    priceEngine.getCurrentPrices()
  );
  const [activeSymbol, setActiveSymbol] = useState("EUR/USD");

  // Dev panel state
  const [useLiveData, setUseLiveData] = useState(false);
  const [isOverridden, setIsOverridden] = useState(false);
  const [priceMultiplier, setPriceMultiplier] = useState(1.0);
  const [isFrozen, setIsFrozen] = useState(false);
  const [dataSourceStatus, setDataSourceStatus] = useState<"mock" | "live" | "error">("mock");

  // Market mode state
  const [marketMode, setMarketModeState] = useState<"FOREX" | "CRYPTO">("FOREX");
  const [frozenSymbols, setFrozenSymbols] = useState<Record<string, boolean>>({});
  const [symbolOverrides, setSymbolOverrides] = useState<Record<string, number>>({});

  // Stable refs — read current values inside interval/subscribe callbacks
  const positionsRef = useRef(openPositions);
  positionsRef.current = openPositions;
  const balanceRef = useRef(balance);
  balanceRef.current = balance;
  const pricesRef = useRef(prices);
  pricesRef.current = prices;
  const isFrozenRef = useRef(isFrozen);
  isFrozenRef.current = isFrozen;
  const isOverriddenRef = useRef(isOverridden);
  isOverriddenRef.current = isOverridden;
  const priceMultiplierRef = useRef(priceMultiplier);
  priceMultiplierRef.current = priceMultiplier;
  const frozenSymbolsRef = useRef(frozenSymbols);
  frozenSymbolsRef.current = frozenSymbols;
  const symbolOverridesRef = useRef(symbolOverrides);
  symbolOverridesRef.current = symbolOverrides;
  const marketModeRef = useRef(marketMode);
  marketModeRef.current = marketMode;

  // Derived: instrument list and accent palette for current mode
  const activeInstruments = useMemo(
    () => (marketMode === "CRYPTO" ? CRYPTO_INSTRUMENTS : FOREX_INSTRUMENTS),
    [marketMode]
  );
  const accent = useMemo(
    () => (marketMode === "CRYPTO" ? CRYPTO_ACCENT : FOREX_ACCENT),
    [marketMode]
  );
  const activeInstrumentsRef = useRef(activeInstruments);
  activeInstrumentsRef.current = activeInstruments;

  // --- Shared tick application ---
  // Merges new ticks over last known prices, skips per-symbol frozen symbols,
  // applies global + per-symbol multipliers, then updates state.
  function applyTicks(ticks: Record<string, PriceTick>) {
    const effectiveTicks: Record<string, PriceTick> = { ...pricesRef.current };

    for (const [sym, tick] of Object.entries(ticks)) {
      if (frozenSymbolsRef.current[sym]) continue; // keep last price for frozen symbols

      const globalM = isOverriddenRef.current ? priceMultiplierRef.current : 1.0;
      const symM = symbolOverridesRef.current[sym] ?? 1.0;
      const m = globalM * symM;

      effectiveTicks[sym] =
        m === 1.0
          ? tick
          : { ...tick, bid: tick.bid * m, ask: tick.ask * m, change: tick.change * m };
    }

    setPrices(effectiveTicks);
    setOpenPositions((prev) =>
      prev.map((pos) => {
        const t = effectiveTicks[pos.symbol];
        if (!t) return pos;
        const inst = INSTRUMENTS.find((i) => i.symbol === pos.symbol)!;
        const closePrice = pos.direction === "BUY" ? t.bid : t.ask;
        const rawPnl =
          pos.direction === "BUY"
            ? (closePrice - pos.openPrice) * pos.lots * inst.contractSize
            : (pos.openPrice - closePrice) * pos.lots * inst.contractSize;
        return { ...pos, pnl: rawPnl };
      })
    );
  }

  // --- Mock data path (priceEngine, 600ms) ---
  useEffect(() => {
    if (useLiveData) return;
    priceEngine.start();
    setDataSourceStatus("mock");
    const unsub = priceEngine.subscribe((ticks) => {
      if (isFrozenRef.current) return;
      applyTicks(ticks);
    });
    return () => {
      unsub();
      priceEngine.stop();
    };
  }, [useLiveData]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Live data path (API polling, 5s) ---
  useEffect(() => {
    if (!useLiveData) return;
    setDataSourceStatus("live");
    const mode = marketModeRef.current === "CRYPTO" ? "crypto" : "forex";
    const allSymbols = activeInstrumentsRef.current.map((i) => i.symbol).join(",");

    async function poll() {
      if (isFrozenRef.current) return;
      try {
        const res = await fetch(
          `/api/market-data?symbols=${encodeURIComponent(allSymbols)}&mode=${mode}`
        );
        if (!res.ok) throw new Error("non-ok");
        const liveTicks: Record<string, PriceTick> = await res.json();
        const merged = { ...pricesRef.current, ...liveTicks };
        applyTicks(merged);
        setDataSourceStatus("live");
      } catch {
        setDataSourceStatus("error");
      }
    }

    poll();
    const id = setInterval(poll, 5000);
    return () => clearInterval(id);
  }, [useLiveData, marketMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Market mode switch ---
  const setMarketMode = useCallback((mode: "FOREX" | "CRYPTO") => {
    setOpenPositions([]);
    setClosedTrades([]);
    setSymbolOverrides({});
    setFrozenSymbols({});
    setIsOverridden(false);
    setPriceMultiplier(1.0);
    setIsFrozen(false);
    setActiveSymbol(mode === "CRYPTO" ? "BTC/USD" : "EUR/USD");
    setMarketModeState(mode);
  }, []);

  // --- Global preset market events ---
  const spikeRevertRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerMarketEvent = useCallback(
    (event: "crash" | "squeeze" | "spike" | "freeze" | "reset") => {
      if (spikeRevertRef.current) {
        clearTimeout(spikeRevertRef.current);
        spikeRevertRef.current = null;
      }
      switch (event) {
        case "crash":
          setPriceMultiplier(0.8);
          setIsOverridden(true);
          break;
        case "squeeze":
          setPriceMultiplier(1.2);
          setIsOverridden(true);
          break;
        case "spike":
          setPriceMultiplier(1.1);
          setIsOverridden(true);
          spikeRevertRef.current = setTimeout(() => {
            setPriceMultiplier(1.0);
            setIsOverridden(false);
          }, 3000);
          break;
        case "freeze":
          setIsFrozen(true);
          break;
        case "reset":
          setPriceMultiplier(1.0);
          setIsOverridden(false);
          setIsFrozen(false);
          setSymbolOverrides({});
          setFrozenSymbols({});
          Object.values(pumpDumpTimersRef.current).forEach((timers) =>
            timers.forEach(clearTimeout)
          );
          pumpDumpTimersRef.current = {};
          break;
      }
    },
    []
  );

  // --- Per-symbol crypto events ---
  const pumpDumpTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>[]>>({});

  const triggerSymbolEvent = useCallback(
    (event: "pump_dump" | "rug_pull" | "network_outage", symbol: string) => {
      // Cancel any in-progress pump/dump animation for this symbol
      if (pumpDumpTimersRef.current[symbol]) {
        pumpDumpTimersRef.current[symbol].forEach(clearTimeout);
        delete pumpDumpTimersRef.current[symbol];
      }

      switch (event) {
        case "pump_dump": {
          setSymbolOverrides((prev) => ({ ...prev, [symbol]: 2.5 }));
          const t1 = setTimeout(
            () => setSymbolOverrides((prev) => ({ ...prev, [symbol]: 1.3 })),
            5000
          );
          const t2 = setTimeout(
            () => setSymbolOverrides((prev) => ({ ...prev, [symbol]: 0.7 })),
            10000
          );
          const t3 = setTimeout(() => {
            setSymbolOverrides((prev) => {
              const next = { ...prev };
              delete next[symbol];
              return next;
            });
            delete pumpDumpTimersRef.current[symbol];
          }, 15000);
          pumpDumpTimersRef.current[symbol] = [t1, t2, t3];
          break;
        }
        case "rug_pull":
          setSymbolOverrides((prev) => ({ ...prev, [symbol]: 0.001 }));
          break;
        case "network_outage":
          setFrozenSymbols((prev) => ({ ...prev, [symbol]: true }));
          break;
      }
    },
    []
  );

  // Cancel all pump timers on unmount
  useEffect(() => {
    return () => {
      Object.values(pumpDumpTimersRef.current).forEach((timers) =>
        timers.forEach(clearTimeout)
      );
    };
  }, []);

  // --- Derived account values ---
  const totalPnl = openPositions.reduce((sum, p) => sum + p.pnl, 0);
  const usedMargin = openPositions.reduce((sum, p) => {
    const inst = INSTRUMENTS.find((i) => i.symbol === p.symbol)!;
    const tick = prices[p.symbol];
    if (!tick) return sum;
    return sum + (tick.bid * p.lots * inst.contractSize) / 100;
  }, 0);
  const equity = balance + totalPnl;
  const freeMargin = equity - usedMargin;

  // --- Order actions ---
  const placeOrder = useCallback(
    (symbol: string, direction: "BUY" | "SELL", lots: number, leverage: number) => {
      const tick = pricesRef.current[symbol];
      if (!tick) return;
      const openPrice = direction === "BUY" ? tick.ask : tick.bid;
      const newPos: Position = {
        id: crypto.randomUUID(),
        symbol,
        direction,
        lots,
        openPrice,
        openTime: new Date(),
        pnl: 0,
      };
      setOpenPositions((prev) => [...prev, newPos]);
      void leverage;
    },
    []
  );

  const closePosition = useCallback((id: string) => {
    setOpenPositions((prev) => {
      const pos = prev.find((p) => p.id === id);
      if (!pos) return prev;
      const tick = pricesRef.current[pos.symbol];
      const closePrice = tick
        ? pos.direction === "BUY"
          ? tick.bid
          : tick.ask
        : pos.openPrice;
      const closed: ClosedTrade = {
        ...pos,
        closePrice,
        closeTime: new Date(),
        pnl: pos.pnl,
      };
      setClosedTrades((t) => [closed, ...t]);
      setBalance((b) => b + pos.pnl);
      return prev.filter((p) => p.id !== id);
    });
  }, []);

  return (
    <TradingContext.Provider
      value={{
        balance,
        equity,
        usedMargin,
        freeMargin,
        openPositions,
        closedTrades,
        prices,
        activeSymbol,
        setActiveSymbol,
        placeOrder,
        closePosition,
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
        setMarketMode,
        activeInstruments,
        accent,
        frozenSymbols,
        symbolOverrides,
        triggerSymbolEvent,
      }}
    >
      {children}
    </TradingContext.Provider>
  );
}

export function useTradingContext() {
  const ctx = useContext(TradingContext);
  if (!ctx) throw new Error("useTradingContext must be inside TradingProvider");
  return ctx;
}
