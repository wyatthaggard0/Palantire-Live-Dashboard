"use client";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatCurrency } from "@/lib/format";
import type { ApiResponse, EarningsData } from "@/lib/types";

export default function EarningsTracker() {
  const { data: res } = useQuery<ApiResponse<EarningsData>>({
    queryKey: ["earnings"],
    queryFn: () => fetch("/api/earnings").then((r) => r.json()),
    staleTime: 3600000,
  });

  const earnings = res?.data;

  const chartData = (earnings?.history ?? []).slice().reverse().map((h) => ({
    period: h.period,
    actual: h.actual,
    estimate: h.estimate,
    beat: h.actual != null && h.estimate != null && h.actual >= h.estimate,
    surprise: h.surprisePercent != null ? +(h.surprisePercent * 100).toFixed(2) : null,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Earnings</CardTitle>
        {earnings?.nextEarningsDate && (
          <div className="text-xs text-slate-400">
            Next: <span className="text-blue-400 font-medium">{formatDate(earnings.nextEarningsDate)}</span>
            {earnings.nextEarningsEstimate != null && (
              <span className="ml-2">Est. EPS: <span className="text-white">{formatCurrency(earnings.nextEarningsEstimate)}</span></span>
            )}
          </div>
        )}
      </CardHeader>

      {!earnings ? (
        <div className="animate-pulse h-48 rounded bg-[#1e1e2e]" />
      ) : (
        <>
          <div className="mb-4">
            <p className="text-xs text-slate-500 mb-2">EPS — Actual vs Estimate</p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} barGap={4}>
                <XAxis dataKey="period" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{ background: "#111118", border: "1px solid #1e1e2e", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "#94a3b8" }}
                  formatter={(v) => [`$${Number(v)?.toFixed(3)}`, undefined]}
                />
                <ReferenceLine y={0} stroke="#1e1e2e" />
                <Bar dataKey="estimate" name="Estimate" fill="#3b82f640" radius={[3, 3, 0, 0]} />
                <Bar dataKey="actual" name="Actual" radius={[3, 3, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.beat ? "#22c55e" : "#ef4444"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#1e1e2e] text-slate-500">
                  <th className="text-left py-1.5 pr-3">Period</th>
                  <th className="text-right py-1.5 px-3">Actual</th>
                  <th className="text-right py-1.5 px-3">Estimate</th>
                  <th className="text-right py-1.5 px-3">Surprise</th>
                </tr>
              </thead>
              <tbody>
                {chartData.slice().reverse().map((row) => (
                  <tr key={row.period} className="border-b border-[#1e1e2e]/50">
                    <td className="py-1.5 pr-3 text-slate-400">{row.period}</td>
                    <td className={`text-right py-1.5 px-3 font-medium ${row.beat ? "text-green-400" : "text-red-400"}`}>
                      {row.actual != null ? `$${row.actual.toFixed(3)}` : "—"}
                    </td>
                    <td className="text-right py-1.5 px-3 text-slate-300">
                      {row.estimate != null ? `$${row.estimate.toFixed(3)}` : "—"}
                    </td>
                    <td className={`text-right py-1.5 px-3 ${row.beat ? "text-green-400" : "text-red-400"}`}>
                      {row.surprise != null ? `${row.surprise > 0 ? "+" : ""}${row.surprise}%` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}
