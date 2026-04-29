"use client";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency, formatLargeCurrency, formatLargeNumber, formatTime } from "@/lib/format";
import type { ApiResponse, QuoteData } from "@/lib/types";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";

export default function HeaderCard() {
  const { data: res, dataUpdatedAt } = useQuery<ApiResponse<QuoteData>>({
    queryKey: ["quote"],
    queryFn: () => fetch("/api/quote").then((r) => r.json()),
    refetchInterval: 15000,
    staleTime: 14000,
  });

  const q = res?.data;
  const isUp = (q?.regularMarketChange ?? 0) >= 0;
  const changeColor = isUp ? "text-green-400" : "text-red-400";
  const lastUpdated = dataUpdatedAt ? formatTime(new Date(dataUpdatedAt).toISOString()) : "—";

  if (!q) {
    return (
      <div className="rounded-xl border border-[#1e1e2e] bg-[#111118] p-6 animate-pulse">
        <div className="h-8 w-48 rounded bg-[#1e1e2e] mb-3" />
        <div className="h-12 w-36 rounded bg-[#1e1e2e]" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#1e1e2e] bg-[#111118] p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-2xl font-bold text-white">{q.symbol}</span>
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                q.marketState === "REGULAR"
                  ? "bg-green-500/10 text-green-400 border-green-500/20"
                  : "bg-slate-500/10 text-slate-400 border-slate-500/20"
              }`}
            >
              {q.marketState === "REGULAR" ? "Market Open" : "Market Closed"}
            </span>
          </div>
          <p className="text-slate-400 text-sm mb-4">{q.shortName} · {q.exchangeName}</p>

          <div className="flex items-end gap-3">
            <span className="text-5xl font-bold text-white">{formatCurrency(q.regularMarketPrice)}</span>
            <div className={`flex items-center gap-1 mb-1 ${changeColor}`}>
              {isUp ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
              <span className="text-lg font-semibold">
                {isUp ? "+" : ""}{formatCurrency(q.regularMarketChange)} ({isUp ? "+" : ""}{(q.regularMarketChangePercent * 100).toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-2 md:text-right text-sm">
          <StatItem label="Open" value={formatCurrency(q.regularMarketOpen)} />
          <StatItem label="Prev Close" value={formatCurrency(q.previousClose)} />
          <StatItem label="Day High" value={formatCurrency(q.regularMarketDayHigh)} />
          <StatItem label="Day Low" value={formatCurrency(q.regularMarketDayLow)} />
          <StatItem label="52W High" value={formatCurrency(q.fiftyTwoWeekHigh)} />
          <StatItem label="52W Low" value={formatCurrency(q.fiftyTwoWeekLow)} />
          <StatItem label="Volume" value={formatLargeNumber(q.regularMarketVolume)} />
          <StatItem label="Mkt Cap" value={formatLargeCurrency(q.marketCap)} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
        <Activity size={12} />
        <span>Last updated: {lastUpdated}</span>
      </div>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-slate-500">{label}: </span>
      <span className="text-slate-200 font-medium">{value}</span>
    </div>
  );
}
