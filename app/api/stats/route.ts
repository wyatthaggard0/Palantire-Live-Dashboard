import { NextResponse } from "next/server";
import { getQuoteSummary, meta } from "@/lib/yahoo";

export const revalidate = 3600;

function raw(obj: unknown): number | null {
  if (obj == null) return null;
  if (typeof obj === "number") return obj;
  if (typeof obj === "object" && "raw" in (obj as object))
    return (obj as { raw?: number }).raw ?? null;
  return null;
}

export async function GET() {
  try {
    const ticker = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";
    const summary = await getQuoteSummary(ticker, ["defaultKeyStatistics", "summaryDetail", "financialData"]);

    const ks = summary.defaultKeyStatistics;
    const sd = summary.summaryDetail;
    const fd = summary.financialData;

    const data = [
      { label: "Market Cap", value: raw(ks?.enterpriseValue) ?? raw(sd?.marketCap) },
      { label: "Enterprise Value", value: raw(ks?.enterpriseValue) },
      { label: "P/E (TTM)", value: raw(sd?.trailingPE) },
      { label: "Forward P/E", value: raw(ks?.forwardPE) },
      { label: "P/S (TTM)", value: raw(ks?.priceToSalesTrailing12Months) },
      { label: "EV/Revenue", value: raw(ks?.enterpriseToRevenue) },
      { label: "EV/EBITDA", value: raw(ks?.enterpriseToEbitda) },
      { label: "Beta", value: raw(ks?.beta) },
      { label: "52-Week High", value: raw(sd?.fiftyTwoWeekHigh) },
      { label: "52-Week Low", value: raw(sd?.fiftyTwoWeekLow) },
      { label: "Avg Volume (3M)", value: raw(sd?.averageVolume) },
      { label: "Short % Float", value: raw(ks?.shortPercentOfFloat) },
      { label: "Shares Outstanding", value: raw(ks?.sharesOutstanding) },
      { label: "Float Shares", value: raw(ks?.floatShares) },
      { label: "Revenue (TTM)", value: raw(fd?.totalRevenue) },
      { label: "Revenue/Share", value: raw(fd?.revenuePerShare) },
      { label: "Gross Margin", value: raw(fd?.grossMargins) },
      { label: "Operating Margin", value: raw(fd?.operatingMargins) },
      { label: "Profit Margin", value: raw(fd?.profitMargins) },
      { label: "Return on Equity", value: raw(fd?.returnOnEquity) },
      { label: "Return on Assets", value: raw(fd?.returnOnAssets) },
      { label: "Free Cash Flow", value: raw(fd?.freeCashflow) },
      { label: "Cash Per Share", value: raw(fd?.totalCashPerShare) },
      { label: "Debt/Equity", value: raw(fd?.debtToEquity) },
    ];

    return NextResponse.json({ data, meta: meta() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
