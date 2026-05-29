import { PriceTick } from "@/lib/priceEngine";
import { Instrument } from "@/lib/mockData";

const SYMBOL_MAP: Record<string, string> = {
  "EUR/USD": "EUR/USD",
  "GBP/USD": "GBP/USD",
  "USD/JPY": "USD/JPY",
  "AUD/USD": "AUD/USD",
  "USD/CAD": "USD/CAD",
  "USD/CHF": "USD/CHF",
  "XAU/USD": "XAU/USD",
  "XAG/USD": "XAG/USD",
  "US30":    "DJI",
  "NAS100":  "NDX",
  "BTC/USD": "BTC/USD",
  "ETH/USD": "ETH/USD",
};

const REVERSE_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(SYMBOL_MAP).map(([ours, theirs]) => [theirs, ours])
);

export function getSymbolsParam(ourSymbols: string[]): string {
  return ourSymbols
    .map((s) => SYMBOL_MAP[s])
    .filter(Boolean)
    .join(",");
}

interface TwelveDataQuote {
  symbol?: string;
  close?: string;
  change?: string;
  percent_change?: string;
  status?: string;
}

// --- CoinGecko adapter (keyless, crypto) ---

const COINGECKO_ID_MAP: Record<string, string> = {
  "BTC/USD":  "bitcoin",
  "ETH/USD":  "ethereum",
  "SOL/USD":  "solana",
  "DOGE/USD": "dogecoin",
  "PEPE/USD": "pepe",
  "SHIB/USD": "shiba-inu",
};

const REVERSE_COINGECKO_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(COINGECKO_ID_MAP).map(([ours, cgId]) => [cgId, ours])
);

export function getCoinGeckoIds(ourSymbols: string[]): string {
  return ourSymbols
    .map((s) => COINGECKO_ID_MAP[s])
    .filter(Boolean)
    .join(",");
}

interface CoinGeckoPrice {
  usd?: number;
  usd_24h_change?: number;
}

export function adaptCoinGeckoResponse(
  raw: unknown,
  instruments: Instrument[]
): Record<string, PriceTick> {
  if (!raw || typeof raw !== "object") return {};
  const result: Record<string, PriceTick> = {};

  for (const [cgId, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== "object") continue;
    const entry = val as CoinGeckoPrice;
    const mid = entry.usd;
    if (typeof mid !== "number" || mid <= 0) continue;

    const ourSymbol = REVERSE_COINGECKO_MAP[cgId];
    if (!ourSymbol) continue;

    const inst = instruments.find((i) => i.symbol === ourSymbol);
    if (!inst) continue;

    const changePercent = entry.usd_24h_change ?? 0;
    const change = mid * changePercent / 100;
    const halfSpread = inst.spread / 2;

    result[ourSymbol] = {
      symbol: ourSymbol,
      bid: mid - halfSpread,
      ask: mid + halfSpread,
      change,
      changePercent,
      direction: change > 0 ? "up" : change < 0 ? "down" : "flat",
    };
  }

  return result;
}

// --- Twelve Data adapter (existing, forex) ---

export function adaptQuoteResponse(
  raw: unknown,
  instruments: Instrument[]
): Record<string, PriceTick> {
  if (!raw || typeof raw !== "object") return {};

  const result: Record<string, PriceTick> = {};

  const entries: [string, unknown][] = [];

  // Single-symbol response: { close, change, ... }
  // Multi-symbol response:  { "EUR/USD": { close, ... }, "GBP/USD": { ... } }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.close === "string" && typeof obj.symbol === "string") {
    entries.push([obj.symbol as string, obj]);
  } else {
    for (const [key, val] of Object.entries(obj)) {
      if (val && typeof val === "object") {
        entries.push([key, val]);
      }
    }
  }

  for (const [tdSymbol, val] of entries) {
    const quote = val as TwelveDataQuote;
    if (quote.status && quote.status !== "ok") continue;

    const ourSymbol = REVERSE_MAP[tdSymbol];
    if (!ourSymbol) continue;

    const inst = instruments.find((i) => i.symbol === ourSymbol);
    if (!inst) continue;

    const mid = parseFloat(quote.close ?? "");
    const change = parseFloat(quote.change ?? "0");
    const changePercent = parseFloat(quote.percent_change ?? "0");
    if (isNaN(mid) || mid <= 0) continue;

    const halfSpread = inst.spread / 2;
    result[ourSymbol] = {
      symbol: ourSymbol,
      bid: mid - halfSpread,
      ask: mid + halfSpread,
      change,
      changePercent,
      direction: change > 0 ? "up" : change < 0 ? "down" : "flat",
    };
  }

  return result;
}
