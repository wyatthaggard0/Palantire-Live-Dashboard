"use client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatLargeCurrency, formatLargeNumber, formatPercent, formatNumber } from "@/lib/format";
import type { ApiResponse } from "@/lib/types";

interface StatItem {
  label: string;
  value: number | null;
}

const PERCENT_LABELS = new Set([
  "Short % Float",
  "Gross Margin",
  "Operating Margin",
  "Profit Margin",
  "Return on Equity",
  "Return on Assets",
]);

const LARGE_DOLLAR_LABELS = new Set([
  "Market Cap",
  "Enterprise Value",
  "Revenue (TTM)",
  "Free Cash Flow",
]);

const LARGE_NUMBER_LABELS = new Set(["Avg Volume (3M)", "Shares Outstanding", "Float Shares"]);

function formatStat(label: string, value: number | null): string {
  if (value == null) return "—";
  if (PERCENT_LABELS.has(label)) return formatPercent(value);
  if (LARGE_DOLLAR_LABELS.has(label)) return formatLargeCurrency(value);
  if (LARGE_NUMBER_LABELS.has(label)) return formatLargeNumber(value);
  if (label.includes("52W") || label.includes("Price") || label === "Cash Per Share" || label === "Revenue/Share")
    return formatCurrency(value);
  return formatNumber(value, 2);
}

export default function StatsGrid() {
  const { data: res } = useQuery<ApiResponse<StatItem[]>>({
    queryKey: ["stats"],
    queryFn: () => fetch("/api/stats").then((r) => r.json()),
    staleTime: 3600000,
  });

  if (!res?.data) {
    return (
      <Card>
        <CardHeader><CardTitle>Key Statistics</CardTitle></CardHeader>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="animate-pulse h-12 rounded bg-[#1e1e2e]" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Key Statistics</CardTitle></CardHeader>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {res.data.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-[#0d0d14] border border-[#1e1e2e] p-3">
            <div className="text-xs text-slate-500 mb-1">{stat.label}</div>
            <div className="text-sm font-semibold text-slate-100">{formatStat(stat.label, stat.value)}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
