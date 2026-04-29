import { NextResponse } from "next/server";
import { getQuoteSummary, meta } from "@/lib/yahoo";

export const revalidate = 3600;

export async function GET() {
  try {
    const ticker = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";
    const summary = await getQuoteSummary(ticker, ["financialData", "recommendationTrend"]);

    const fd = summary.financialData;
    const trend = summary.recommendationTrend?.trend?.[0];

    const data = {
      targetLow: (fd?.targetLowPrice as { raw?: number } | null)?.raw ?? 0,
      targetHigh: (fd?.targetHighPrice as { raw?: number } | null)?.raw ?? 0,
      targetMean: (fd?.targetMeanPrice as { raw?: number } | null)?.raw ?? 0,
      targetMedian: (fd?.targetMedianPrice as { raw?: number } | null)?.raw ?? 0,
      currentPrice: (fd?.currentPrice as { raw?: number } | null)?.raw ?? 0,
      recommendation: fd?.recommendationKey ?? "none",
      strongBuy: trend?.strongBuy ?? 0,
      buy: trend?.buy ?? 0,
      hold: trend?.hold ?? 0,
      sell: trend?.sell ?? 0,
      strongSell: trend?.strongSell ?? 0,
    };

    return NextResponse.json({ data, meta: meta() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
