"use client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { ApiResponse, AnalystData } from "@/lib/types";

const RATING_LABELS: Record<string, string> = {
  "strong_buy": "Strong Buy",
  "buy": "Buy",
  "hold": "Hold",
  "sell": "Sell",
  "strong_sell": "Strong Sell",
  "none": "No Rating",
};

const RATING_COLORS: Record<string, string> = {
  "strong_buy": "text-green-400",
  "buy": "text-green-300",
  "hold": "text-yellow-400",
  "sell": "text-red-300",
  "strong_sell": "text-red-400",
};

export default function AnalystCard() {
  const { data: res } = useQuery<ApiResponse<AnalystData>>({
    queryKey: ["analysts"],
    queryFn: () => fetch("/api/analysts").then((r) => r.json()),
    staleTime: 3600000,
  });

  const d = res?.data;

  if (!d) {
    return (
      <Card>
        <CardHeader><CardTitle>Analyst Ratings</CardTitle></CardHeader>
        <div className="animate-pulse h-40 rounded bg-[#1e1e2e]" />
      </Card>
    );
  }

  const total = d.strongBuy + d.buy + d.hold + d.sell + d.strongSell || 1;
  const ratings = [
    { label: "Strong Buy", count: d.strongBuy, color: "bg-green-500" },
    { label: "Buy", count: d.buy, color: "bg-green-400" },
    { label: "Hold", count: d.hold, color: "bg-yellow-400" },
    { label: "Sell", count: d.sell, color: "bg-red-400" },
    { label: "Strong Sell", count: d.strongSell, color: "bg-red-500" },
  ];

  const priceUpsidePercent = d.currentPrice > 0
    ? ((d.targetMean - d.currentPrice) / d.currentPrice) * 100
    : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analyst Ratings</CardTitle>
        <span className={`text-sm font-semibold ${RATING_COLORS[d.recommendation] ?? "text-slate-400"}`}>
          {RATING_LABELS[d.recommendation] ?? d.recommendation}
        </span>
      </CardHeader>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <p className="text-xs text-slate-500 mb-3">Consensus Breakdown ({total} analysts)</p>
          <div className="space-y-2">
            {ratings.map((r) => (
              <div key={r.label} className="flex items-center gap-2">
                <span className="text-xs text-slate-400 w-20">{r.label}</span>
                <div className="flex-1 h-2 rounded-full bg-[#1e1e2e] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${r.color}`}
                    style={{ width: `${(r.count / total) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400 w-6 text-right">{r.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs text-slate-500">Price Targets</p>
          <div className="space-y-2">
            <PriceTargetRow label="Mean" value={formatCurrency(d.targetMean)} upside={priceUpsidePercent} />
            <PriceTargetRow label="Median" value={formatCurrency(d.targetMedian)} />
            <PriceTargetRow label="High" value={formatCurrency(d.targetHigh)} />
            <PriceTargetRow label="Low" value={formatCurrency(d.targetLow)} />
            <PriceTargetRow label="Current" value={formatCurrency(d.currentPrice)} highlight />
          </div>
        </div>
      </div>
    </Card>
  );
}

function PriceTargetRow({
  label,
  value,
  upside,
  highlight,
}: {
  label: string;
  value: string;
  upside?: number;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className={`text-xs ${highlight ? "text-slate-300" : "text-slate-500"}`}>{label}</span>
      <div className="flex items-center gap-2">
        {upside != null && (
          <span className={`text-xs ${upside >= 0 ? "text-green-400" : "text-red-400"}`}>
            {upside >= 0 ? "+" : ""}{upside.toFixed(1)}%
          </span>
        )}
        <span className={`text-sm font-medium ${highlight ? "text-blue-400" : "text-slate-200"}`}>{value}</span>
      </div>
    </div>
  );
}
