"use client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatLargeCurrency, formatPercent, formatNumber } from "@/lib/format";
import type { ApiResponse, PeerRow } from "@/lib/types";

const TICKER = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";

export default function PeersTable() {
  const { data: res } = useQuery<ApiResponse<PeerRow[]>>({
    queryKey: ["peers"],
    queryFn: () => fetch("/api/peers").then((r) => r.json()),
    staleTime: 3600000,
  });

  const rows = res?.data ?? [];

  return (
    <Card>
      <CardHeader><CardTitle>Peer Comparison</CardTitle></CardHeader>
      {!res ? (
        <div className="animate-pulse h-40 rounded bg-[#1e1e2e]" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e1e2e] text-slate-500 text-xs">
                <th className="text-left py-2 pr-4">Symbol</th>
                <th className="text-right py-2 px-3">Price</th>
                <th className="text-right py-2 px-3">Mkt Cap</th>
                <th className="text-right py-2 px-3">P/E (Fwd)</th>
                <th className="text-right py-2 px-3">P/S</th>
                <th className="text-right py-2 px-3">Rev Growth</th>
                <th className="text-right py-2 px-3">Gross Margin</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.symbol}
                  className={`border-b border-[#1e1e2e]/50 hover:bg-[#0d0d14] transition-colors ${
                    row.symbol === TICKER ? "bg-blue-600/5" : ""
                  }`}
                >
                  <td className="py-2 pr-4">
                    <div className={`font-semibold ${row.symbol === TICKER ? "text-blue-400" : "text-slate-100"}`}>
                      {row.symbol}
                    </div>
                    <div className="text-xs text-slate-500 truncate max-w-[140px]">{row.name}</div>
                  </td>
                  <td className="text-right py-2 px-3 text-slate-200">{formatCurrency(row.price)}</td>
                  <td className="text-right py-2 px-3 text-slate-200">{formatLargeCurrency(row.marketCap)}</td>
                  <td className="text-right py-2 px-3 text-slate-200">{row.peRatio != null ? formatNumber(row.peRatio, 1) : "—"}</td>
                  <td className="text-right py-2 px-3 text-slate-200">{row.psRatio != null ? formatNumber(row.psRatio, 1) : "—"}</td>
                  <td className={`text-right py-2 px-3 font-medium ${
                    row.revenueGrowth == null ? "text-slate-500" :
                    row.revenueGrowth >= 0 ? "text-green-400" : "text-red-400"
                  }`}>
                    {row.revenueGrowth != null ? formatPercent(row.revenueGrowth) : "—"}
                  </td>
                  <td className="text-right py-2 px-3 text-slate-200">
                    {row.grossMargin != null ? formatPercent(row.grossMargin) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
