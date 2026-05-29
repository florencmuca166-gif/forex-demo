import { NextRequest } from "next/server";
import { INSTRUMENTS } from "@/lib/mockData";
import {
  getSymbolsParam,
  adaptQuoteResponse,
  getCoinGeckoIds,
  adaptCoinGeckoResponse,
} from "@/lib/marketDataAdapter";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("symbols") ?? "";
  const ourSymbols = raw.split(",").map((s) => s.trim()).filter(Boolean);
  const mode = request.nextUrl.searchParams.get("mode") ?? "forex";

  if (!ourSymbols.length) {
    return Response.json({ error: "No symbols provided" }, { status: 400 });
  }

  // --- Crypto path: CoinGecko (keyless) ---
  if (mode === "crypto") {
    const cgIds = getCoinGeckoIds(ourSymbols);
    if (!cgIds) {
      return Response.json({ error: "No mappable crypto symbols" }, { status: 400 });
    }
    const url =
      `https://api.coingecko.com/api/v3/simple/price` +
      `?ids=${encodeURIComponent(cgIds)}&vs_currencies=usd&include_24hr_change=true`;
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return Response.json({ error: "Upstream error" }, { status: 502 });
      const rawData = await res.json();
      const ticks = adaptCoinGeckoResponse(rawData, INSTRUMENTS);
      return Response.json(ticks);
    } catch {
      return Response.json({ error: "Fetch failed" }, { status: 502 });
    }
  }

  // --- Forex path: Twelve Data ---
  const apiKey = process.env.TWELVE_DATA_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "API key not configured" }, { status: 503 });
  }

  const tdSymbols = getSymbolsParam(ourSymbols);
  if (!tdSymbols) {
    return Response.json({ error: "No mappable symbols" }, { status: 400 });
  }

  const url = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(tdSymbols)}&apikey=${apiKey}`;

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return Response.json({ error: "Upstream error" }, { status: 502 });
    const rawData = await res.json();
    const ticks = adaptQuoteResponse(rawData, INSTRUMENTS);
    return Response.json(ticks);
  } catch {
    return Response.json({ error: "Fetch failed" }, { status: 502 });
  }
}
