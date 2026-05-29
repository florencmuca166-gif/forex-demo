"use client";

import { INSTRUMENTS, Instrument } from "./mockData";

export interface PriceTick {
  symbol: string;
  bid: number;
  ask: number;
  change: number;
  changePercent: number;
  direction: "up" | "down" | "flat";
}

export interface CandleBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

type TickCallback = (ticks: Record<string, PriceTick>) => void;

class PriceEngine {
  private prices: Record<string, number> = {};
  private openPrices: Record<string, number> = {};
  private subscribers: Set<TickCallback> = new Set();
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    INSTRUMENTS.forEach((inst) => {
      this.prices[inst.symbol] = inst.basePrice;
      this.openPrices[inst.symbol] = inst.basePrice;
    });
  }

  subscribe(cb: TickCallback) {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  start() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => this.tick(), 600);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  getCurrentPrices(): Record<string, PriceTick> {
    return this.buildTicks();
  }

  private tick() {
    INSTRUMENTS.forEach((inst) => {
      this.prices[inst.symbol] = this.nextPrice(inst);
    });
    const ticks = this.buildTicks();
    this.subscribers.forEach((cb) => cb(ticks));
  }

  private nextPrice(inst: Instrument): number {
    const current = this.prices[inst.symbol];
    // Slight mean-reversion bias so price doesn't drift too far from seed
    const base = inst.basePrice;
    const meanReversionForce = (base - current) * 0.002;
    const randomWalk = (Math.random() - 0.498) * inst.volatility;
    const next = current + randomWalk + meanReversionForce;
    // Hard clamp at ±5% from base
    const cap = base * 0.05;
    return Math.min(base + cap, Math.max(base - cap, next));
  }

  private buildTicks(): Record<string, PriceTick> {
    const ticks: Record<string, PriceTick> = {};
    INSTRUMENTS.forEach((inst) => {
      const mid = this.prices[inst.symbol];
      const halfSpread = inst.spread / 2;
      const bid = mid - halfSpread;
      const ask = mid + halfSpread;
      const change = mid - this.openPrices[inst.symbol];
      const changePercent = (change / this.openPrices[inst.symbol]) * 100;
      ticks[inst.symbol] = {
        symbol: inst.symbol,
        bid,
        ask,
        change,
        changePercent,
        direction: change > 0 ? "up" : change < 0 ? "down" : "flat",
      };
    });
    return ticks;
  }

  generateHistory(symbol: string, bars = 200): CandleBar[] {
    const inst = INSTRUMENTS.find((i) => i.symbol === symbol)!;
    const candles: CandleBar[] = [];
    let price = inst.basePrice;
    const now = Math.floor(Date.now() / 1000);
    const interval = 60; // 1-minute candles

    for (let i = bars; i >= 0; i--) {
      const open = price;
      const moves = Array.from({ length: 10 }, () =>
        price + (Math.random() - 0.498) * inst.volatility * 3
      );
      const high = Math.max(open, ...moves);
      const low = Math.min(open, ...moves);
      const close = moves[moves.length - 1];
      candles.push({ time: now - i * interval, open, high, low, close });
      price = close;
    }
    return candles;
  }
}

export const priceEngine = new PriceEngine();
