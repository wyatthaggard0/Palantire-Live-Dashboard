import { NextResponse } from "next/server";
import { getQuoteSummary, meta } from "@/lib/yahoo";

export const revalidate = 3600;

export async function GET() {
  try {
    const ticker = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";
    const summary = await getQuoteSummary(ticker, ["earningsHistory", "earningsTrend", "calendarEvents"]);

    const historyItems: any[] = summary.earningsHistory?.history ?? [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const history = historyItems.map((h: any) => ({
      period: h.period ?? "—",
      actual: (h.epsActual as { raw?: number } | null)?.raw ?? null,
      estimate: (h.epsEstimate as { raw?: number } | null)?.raw ?? null,
      surprise: (h.epsDifference as { raw?: number } | null)?.raw ?? null,
      surprisePercent: (h.surprisePercent as { raw?: number } | null)?.raw ?? null,
    }));

    const earnings = (summary.calendarEvents as { earnings?: { earningsDate?: Date[] } } | null)?.earnings;
    const nextDate = earnings?.earningsDate?.[0];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const trendQuarterly = summary.earningsTrend?.trend?.find((t: any) => t.period === "0q");
    const nextEarningsEstimate = (trendQuarterly?.earningsEstimate?.avg as { raw?: number } | null)?.raw ?? null;

    const data = {
      history,
      nextEarningsDate: nextDate ? new Date(nextDate).toISOString() : null,
      nextEarningsEstimate,
    };

    return NextResponse.json({ data, meta: meta() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
