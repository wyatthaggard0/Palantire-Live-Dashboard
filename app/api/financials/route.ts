import { NextRequest, NextResponse } from "next/server";
import { getQuoteSummary, meta } from "@/lib/yahoo";

export const revalidate = 3600;

export async function GET(req: NextRequest) {
  try {
    const ticker = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";
    const period = req.nextUrl.searchParams.get("period") ?? "annual";
    const isQuarterly = period === "quarterly";

    const modules = isQuarterly
      ? ["incomeStatementHistoryQuarterly", "balanceSheetHistoryQuarterly", "cashflowStatementHistoryQuarterly"]
      : ["incomeStatementHistory", "balanceSheetHistory", "cashflowStatementHistory"];

    const summary = await getQuoteSummary(ticker, modules);

    const incomeStatements = isQuarterly
      ? summary.incomeStatementHistoryQuarterly?.incomeStatementHistory ?? []
      : summary.incomeStatementHistory?.incomeStatementHistory ?? [];

    const balanceSheets = isQuarterly
      ? summary.balanceSheetHistoryQuarterly?.balanceSheetStatements ?? []
      : summary.balanceSheetHistory?.balanceSheetStatements ?? [];

    const cashflows = isQuarterly
      ? summary.cashflowStatementHistoryQuarterly?.cashflowStatements ?? []
      : summary.cashflowStatementHistory?.cashflowStatements ?? [];

    function periods(stmts: { endDate?: Date | null }[]) {
      return stmts.map((s) =>
        s.endDate ? new Date(s.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—"
      );
    }

    function row(label: string, stmts: Record<string, unknown>[], key: string) {
      return { label, values: stmts.map((s) => (s[key] as { raw?: number } | null)?.raw ?? null) };
    }

    const data = {
      income: {
        periods: periods(incomeStatements),
        rows: [
          row("Revenue", incomeStatements, "totalRevenue"),
          row("Gross Profit", incomeStatements, "grossProfit"),
          row("Operating Income", incomeStatements, "operatingIncome"),
          row("Net Income", incomeStatements, "netIncome"),
          row("EBITDA", incomeStatements, "ebitda"),
          row("R&D Expense", incomeStatements, "researchDevelopment"),
          row("SG&A Expense", incomeStatements, "sellingGeneralAdministrative"),
        ],
      },
      balance: {
        periods: periods(balanceSheets),
        rows: [
          row("Cash & Equivalents", balanceSheets, "cash"),
          row("Total Assets", balanceSheets, "totalAssets"),
          row("Total Liabilities", balanceSheets, "totalLiab"),
          row("Stockholders' Equity", balanceSheets, "totalStockholderEquity"),
          row("Long-Term Debt", balanceSheets, "longTermDebt"),
          row("Total Debt", balanceSheets, "totalDebt"),
        ],
      },
      cashflow: {
        periods: periods(cashflows),
        rows: [
          row("Operating Cash Flow", cashflows, "totalCashFromOperatingActivities"),
          row("Capital Expenditures", cashflows, "capitalExpenditures"),
          row("Free Cash Flow", cashflows, "freeCashFlow"),
          row("Investing Activities", cashflows, "totalCashflowsFromInvestingActivities"),
          row("Financing Activities", cashflows, "totalCashFromFinancingActivities"),
        ],
      },
    };

    return NextResponse.json({ data, meta: meta() });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
