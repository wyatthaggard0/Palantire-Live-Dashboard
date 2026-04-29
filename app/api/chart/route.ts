import { NextRequest, NextResponse } from "next/server";
import { getChart, meta } from "@/lib/yahoo";

export const revalidate = 60;

const RANGE_CONFIG: Record<string, { period1: string; interval: string }> = {
  "1D": { period1: "-1d", interval: "5m" },
  "5D": { period1: "-5d", interval: "15m" },
  "1M": { period1: "-1mo", interval: "1d" },
  "6M": { period1: "-6mo", interval: "1d" },
  YTD: { period1: "ytd", interval: "1d" },
  "1Y": { period1: "-1y", interval: "1d" },
  "5Y": { period1: "-5y", interval: "1wk" },
  MAX: { period1: "-20y", interval: "1mo" },
};

function resolvePeriod1(raw: string): string | Date {
  if (raw === "ytd") {
    const now = new Date();
    return new Date(now.getFullYear(), 0, 1);
  }
  const match = raw.match(/^-(\d+)(d|mo|y|wk)$/);
  if (!match) return raw;
  const n = parseInt(match[1]);
  const unit = match[2];
  const date = new Date();
  if (unit === "d") date.setDate(date.getDate() - n);
  else if (unit === "wk") date.setDate(date.getDate() - n * 7);
  else if (unit === "mo") date.setMonth(date.getMonth() - n);
  else if (unit === "y") date.setFullYear(date.getFullYear() - n);
  return date;
}

export async function GET(req: NextRequest) {
  try {
    const range = req.nextUrl.searchParams.get("range") ?? "1Y";
    const ticker = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";
    const cfg = RANGE_CONFIG[range] ?? RANGE_CONFIG["1Y"];
    const period1 = resolvePeriod1(cfg.period1);
    const result = await getChart(ticker, period1, new Date(), cfg.interval);

    const quotes: any[] = result.quotes ?? [];
    const data = quotes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((q: any) => q.open != null && q.close != null)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((q: any) => ({
        time: Math.floor(new Date(q.date).getTime() / 1000),
        open: q.open!,
        high: q.high!,
        low: q.low!,
        close: q.close!,
        volume: q.volume ?? 0,
      }));

    return NextResponse.json({ data, meta: meta() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
