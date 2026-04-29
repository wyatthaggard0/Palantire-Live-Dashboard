import { NextResponse } from "next/server";
import { getQuote, meta } from "@/lib/yahoo";

export const revalidate = 15;

export async function GET() {
  try {
    const ticker = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";
    const q = await getQuote(ticker);
    const data = {
      symbol: q.symbol,
      shortName: q.shortName ?? ticker,
      regularMarketPrice: q.regularMarketPrice ?? 0,
      regularMarketChange: q.regularMarketChange ?? 0,
      regularMarketChangePercent: q.regularMarketChangePercent ?? 0,
      regularMarketVolume: q.regularMarketVolume ?? 0,
      regularMarketDayHigh: q.regularMarketDayHigh ?? 0,
      regularMarketDayLow: q.regularMarketDayLow ?? 0,
      regularMarketOpen: q.regularMarketOpen ?? 0,
      previousClose: q.regularMarketPreviousClose ?? 0,
      marketCap: q.marketCap ?? 0,
      fiftyTwoWeekHigh: q.fiftyTwoWeekHigh ?? 0,
      fiftyTwoWeekLow: q.fiftyTwoWeekLow ?? 0,
      marketState: q.marketState ?? "CLOSED",
      exchangeName: q.fullExchangeName ?? "NASDAQ",
    };
    return NextResponse.json({ data, meta: meta() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
