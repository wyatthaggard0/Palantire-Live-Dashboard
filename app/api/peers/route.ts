import { NextResponse } from "next/server";
import { getQuoteSummary, meta } from "@/lib/yahoo";

export const revalidate = 3600;

const PEERS = ["PLTR", "SNOW", "MDB", "AI", "CRM"];

export async function GET() {
  try {
    const results = await Promise.all(
      PEERS.map((sym) =>
        getQuoteSummary(sym, ["price", "defaultKeyStatistics", "financialData"]).then((s) => ({
          symbol: sym,
          name: (s.price?.shortName as string | null) ?? sym,
          price: (s.price?.regularMarketPrice as { raw?: number } | null)?.raw ?? 0,
          marketCap: (s.price?.marketCap as { raw?: number } | null)?.raw ?? 0,
          peRatio: (s.defaultKeyStatistics?.forwardPE as { raw?: number } | null)?.raw ?? null,
          psRatio: (s.defaultKeyStatistics?.priceToSalesTrailing12Months as { raw?: number } | null)?.raw ?? null,
          revenueGrowth: (s.financialData?.revenueGrowth as { raw?: number } | null)?.raw ?? null,
          grossMargin: (s.financialData?.grossMargins as { raw?: number } | null)?.raw ?? null,
        }))
      )
    );

    return NextResponse.json({ data: results, meta: meta() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
