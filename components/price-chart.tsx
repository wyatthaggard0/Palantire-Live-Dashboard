"use client";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, ChartBar } from "@/lib/types";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

const RANGES = ["1D", "5D", "1M", "6M", "YTD", "1Y", "5Y", "MAX"] as const;
type Range = (typeof RANGES)[number];

export default function PriceChart() {
  const [range, setRange] = useState<Range>("1Y");
  const [showMA50, setShowMA50] = useState(true);
  const [showMA200, setShowMA200] = useState(false);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chartRef = useRef<any>(null);

  const { data: res } = useQuery<ApiResponse<ChartBar[]>>({
    queryKey: ["chart", range],
    queryFn: () => fetch(`/api/chart?range=${range}`).then((r) => r.json()),
    staleTime: 60000,
  });

  useEffect(() => {
    if (!chartContainerRef.current || !res?.data) return;

    import("lightweight-charts").then((lc) => {
      const { createChart, ColorType, CrosshairMode, CandlestickSeries, HistogramSeries, LineSeries } = lc;

      if (chartRef.current) {
        chartRef.current.remove();
      }

      const chart = createChart(chartContainerRef.current!, {
        layout: {
          background: { type: ColorType.Solid, color: "transparent" },
          textColor: "#94a3b8",
        },
        grid: {
          vertLines: { color: "#1e1e2e" },
          horzLines: { color: "#1e1e2e" },
        },
        crosshair: { mode: CrosshairMode.Normal },
        rightPriceScale: { borderColor: "#1e1e2e" },
        timeScale: { borderColor: "#1e1e2e", timeVisible: true },
        width: chartContainerRef.current!.clientWidth,
        height: 380,
      });

      chartRef.current = chart;

      const bars = res.data;

      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#22c55e",
        downColor: "#ef4444",
        borderUpColor: "#22c55e",
        borderDownColor: "#ef4444",
        wickUpColor: "#22c55e",
        wickDownColor: "#ef4444",
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      candleSeries.setData(bars as any);

      const volumeSeries = chart.addSeries(HistogramSeries, {
        color: "#3b82f620",
        priceFormat: { type: "volume" as const },
        priceScaleId: "volume",
      });
      chart.priceScale("volume").applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
      volumeSeries.setData(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        bars.map((b) => ({ time: b.time as any, value: b.volume, color: b.close >= b.open ? "#22c55e30" : "#ef444430" }))
      );

      function calcMA(data: ChartBar[], period: number) {
        return data
          .slice(period - 1)
          .map((_, i) => ({
            time: data[i + period - 1].time,
            value: data.slice(i, i + period).reduce((s, b) => s + b.close, 0) / period,
          }));
      }

      if (showMA50 && bars.length >= 50) {
        const ma50 = chart.addSeries(LineSeries, { color: "#f59e0b", lineWidth: 1, priceLineVisible: false });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ma50.setData(calcMA(bars, 50) as any);
      }

      if (showMA200 && bars.length >= 200) {
        const ma200 = chart.addSeries(LineSeries, { color: "#8b5cf6", lineWidth: 1, priceLineVisible: false });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ma200.setData(calcMA(bars, 200) as any);
      }

      chart.timeScale().fitContent();

      const resizeObserver = new ResizeObserver(() => {
        if (chartContainerRef.current) {
          chart.applyOptions({ width: chartContainerRef.current.clientWidth });
        }
      });
      resizeObserver.observe(chartContainerRef.current!);

      return () => {
        resizeObserver.disconnect();
        chart.remove();
      };
    });
  }, [res?.data, showMA50, showMA200]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Price Chart</CardTitle>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-2 py-0.5 text-xs rounded font-medium transition-colors ${
                  range === r
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-white hover:bg-[#1e1e2e]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <label className="flex items-center gap-1 cursor-pointer text-amber-400">
              <input
                type="checkbox"
                checked={showMA50}
                onChange={(e) => setShowMA50(e.target.checked)}
                className="accent-amber-400"
              />
              MA50
            </label>
            <label className="flex items-center gap-1 cursor-pointer text-purple-400">
              <input
                type="checkbox"
                checked={showMA200}
                onChange={(e) => setShowMA200(e.target.checked)}
                className="accent-purple-400"
              />
              MA200
            </label>
          </div>
        </div>
      </CardHeader>
      <div ref={chartContainerRef} className="w-full" style={{ minHeight: 380 }} />
    </Card>
  );
}
