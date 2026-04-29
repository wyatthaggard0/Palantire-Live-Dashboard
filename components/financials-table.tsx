"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatLargeCurrency } from "@/lib/format";
import type { ApiResponse, FinancialRow } from "@/lib/types";

interface FinancialsData {
  income: { periods: string[]; rows: FinancialRow[] };
  balance: { periods: string[]; rows: FinancialRow[] };
  cashflow: { periods: string[]; rows: FinancialRow[] };
}

type Tab = "income" | "balance" | "cashflow";
const TABS: { key: Tab; label: string }[] = [
  { key: "income", label: "Income" },
  { key: "balance", label: "Balance Sheet" },
  { key: "cashflow", label: "Cash Flow" },
];

function DeltaBadge({ curr, prev }: { curr: number | null; prev: number | null }) {
  if (curr == null || prev == null || prev === 0) return null;
  const pct = ((curr - prev) / Math.abs(prev)) * 100;
  const isPos = pct >= 0;
  return (
    <span className={`ml-1 text-xs ${isPos ? "text-green-400" : "text-red-400"}`}>
      {isPos ? "+" : ""}{pct.toFixed(1)}%
    </span>
  );
}

export default function FinancialsTable() {
  const [tab, setTab] = useState<Tab>("income");
  const [period, setPeriod] = useState<"annual" | "quarterly">("annual");

  const { data: res } = useQuery<ApiResponse<FinancialsData>>({
    queryKey: ["financials", period],
    queryFn: () => fetch(`/api/financials?period=${period}`).then((r) => r.json()),
    staleTime: 3600000,
  });

  const stmt = res?.data?.[tab];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4 flex-wrap">
          <CardTitle>Financial Statements</CardTitle>
          <div className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
                  tab === t.key ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white hover:bg-[#1e1e2e]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 ml-auto">
            {(["annual", "quarterly"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 text-xs rounded font-medium capitalize transition-colors ${
                  period === p ? "bg-slate-600 text-white" : "text-slate-400 hover:text-white hover:bg-[#1e1e2e]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      {!stmt ? (
        <div className="animate-pulse space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-8 rounded bg-[#1e1e2e]" />)}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e1e2e]">
                <th className="text-left py-2 pr-4 text-slate-500 font-medium w-48">Metric</th>
                {stmt.periods.map((p) => (
                  <th key={p} className="text-right py-2 px-3 text-slate-400 font-medium whitespace-nowrap">{p}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stmt.rows.map((row) => (
                <tr key={row.label} className="border-b border-[#1e1e2e]/50 hover:bg-[#0d0d14] transition-colors">
                  <td className="py-2 pr-4 text-slate-300 font-medium">{row.label}</td>
                  {row.values.map((v, i) => (
                    <td key={i} className="text-right py-2 px-3 text-slate-200 whitespace-nowrap">
                      {formatLargeCurrency(v)}
                      {i < row.values.length - 1 && (
                        <DeltaBadge curr={v} prev={row.values[i + 1]} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
