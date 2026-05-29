"use client";

import { useEffect, useRef, useState } from "react";
import { useTradingContext } from "@/context/TradingContext";
import { INSTRUMENTS } from "@/lib/mockData";
import { priceEngine, CandleBar } from "@/lib/priceEngine";

type ChartType = "Candles" | "Line" | "Area";

export default function ChartArea() {
  const { activeSymbol, prices, marketMode, accent } = useTradingContext();
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<unknown>(null);
  const seriesRef = useRef<unknown>(null);
  const [chartType, setChartType] = useState<ChartType>("Candles");
  const [isLoaded, setIsLoaded] = useState(false);

  const inst = INSTRUMENTS.find((i) => i.symbol === activeSymbol)!;
  const tick = prices[activeSymbol];

  // Rebuild chart when symbol, type, or market mode changes.
  // marketMode is included so accent colors update immediately on switch.
  useEffect(() => {
    if (!chartContainerRef.current) return;
    let cleanup = () => {};

    import("lightweight-charts").then((mod) => {
      if (!chartContainerRef.current) return;

      if (chartRef.current) {
        (chartRef.current as { remove: () => void }).remove();
        chartRef.current = null;
        seriesRef.current = null;
      }

      const chart = mod.createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: chartContainerRef.current.clientHeight,
        layout: {
          background: { color: "#07111e" },
          textColor: "#64748b",
        },
        grid: {
          vertLines: { color: "#0f172a" },
          horzLines: { color: "#0f172a" },
        },
        crosshair: {
          vertLine: { color: "#334155", width: 1, style: 3 },
          horzLine: { color: "#334155", width: 1, style: 3 },
        },
        rightPriceScale: { borderColor: "#1e293b" },
        timeScale: {
          borderColor: "#1e293b",
          timeVisible: true,
          secondsVisible: false,
        },
      });

      chartRef.current = chart;

      const history = priceEngine.generateHistory(activeSymbol, 200);

      let series: unknown;
      if (chartType === "Candles") {
        series = chart.addSeries(mod.CandlestickSeries, {
          upColor: accent.chartUp,
          downColor: "#ef4444",
          borderUpColor: accent.chartUp,
          borderDownColor: "#ef4444",
          wickUpColor: accent.chartUp,
          wickDownColor: "#ef4444",
        });
        (series as { setData: (d: unknown) => void }).setData(history);
      } else if (chartType === "Line") {
        series = chart.addSeries(mod.LineSeries, {
          color: accent.chartLine,
          lineWidth: 2,
        });
        (series as { setData: (d: unknown) => void }).setData(
          history.map((b: CandleBar) => ({ time: b.time, value: b.close }))
        );
      } else {
        series = chart.addSeries(mod.AreaSeries, {
          lineColor: accent.chartLine,
          topColor: accent.chartAreaTop,
          bottomColor: accent.chartAreaBottom,
          lineWidth: 2,
        });
        (series as { setData: (d: unknown) => void }).setData(
          history.map((b: CandleBar) => ({ time: b.time, value: b.close }))
        );
      }

      seriesRef.current = series;
      chart.timeScale().fitContent();
      setIsLoaded(true);

      const ro = new ResizeObserver(() => {
        if (chartContainerRef.current) {
          chart.applyOptions({
            width: chartContainerRef.current.clientWidth,
            height: chartContainerRef.current.clientHeight,
          });
        }
      });
      if (chartContainerRef.current) ro.observe(chartContainerRef.current);

      cleanup = () => {
        ro.disconnect();
        chart.remove();
        chartRef.current = null;
        seriesRef.current = null;
      };
    });

    return () => cleanup();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSymbol, chartType, marketMode]);

  useEffect(() => {
    if (!seriesRef.current || !tick) return;
    const s = seriesRef.current as { update: (bar: unknown) => void };
    const now = Math.floor(Date.now() / 1000);
    if (chartType === "Candles") {
      s.update({ time: now, open: tick.ask, high: tick.ask, low: tick.bid, close: tick.bid });
    } else {
      s.update({ time: now, value: tick.bid });
    }
  }, [tick, chartType]);

  return (
    <div className="flex-1 flex flex-col bg-[#07111e] min-w-0">
      {/* Toolbar */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-white font-bold text-sm">{activeSymbol}</span>
          {tick && (
            <>
              <span className={`text-lg font-black font-mono ${
                tick.direction === "up"
                  ? "text-emerald-400"
                  : tick.direction === "down"
                  ? "text-red-400"
                  : "text-slate-300"
              }`}>
                {tick.bid.toFixed(inst.digits)}
              </span>
              <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                tick.changePercent >= 0
                  ? "text-emerald-400 bg-emerald-400/10"
                  : "text-red-400 bg-red-400/10"
              }`}>
                {tick.changePercent >= 0 ? "+" : ""}{tick.changePercent.toFixed(2)}%
              </span>
            </>
          )}
        </div>

        <div className="flex-1" />

        <div className="flex gap-1">
          {(["Candles", "Line", "Area"] as ChartType[]).map((t) => (
            <button
              key={t}
              onClick={() => setChartType(t)}
              className={`text-xs px-2.5 py-1 rounded transition-colors ${
                chartType === t ? accent.activeTab : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tick && (
          <div className="text-xs text-slate-500">
            Spread: <span className="text-slate-300">{(tick.ask - tick.bid).toFixed(inst.digits)}</span>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="flex-1 relative">
        <div ref={chartContainerRef} className="absolute inset-0" />
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-slate-500 text-sm">Loading chart...</div>
          </div>
        )}
      </div>
    </div>
  );
}
