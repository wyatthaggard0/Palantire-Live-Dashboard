Project
A live financial dashboard for Palantir Technologies (ticker: PLTR) sourced from Yahoo Finance. Deployed on Vercel from this GitHub repo.
Stack

Framework: Next.js (App Router) + TypeScript
Styling: Tailwind CSS
UI primitives: shadcn/ui (Radix under the hood)
Charts: Recharts for stat charts; lightweight-charts (TradingView) for the price chart
Data fetching: yahoo-finance2 (unofficial Yahoo Finance client) called server-side only
Client state / caching: TanStack Query (React Query)
Hosting: Vercel
Icons: lucide-react

Architecture

All Yahoo Finance calls happen in Next.js Route Handlers (app/api/**/route.ts) or Server Components. Never call yahoo-finance2 from the browser — the package uses Node APIs and exposing it client-side will leak request signatures and get rate-limited fast.
Use ISR (export const revalidate = 60) for endpoints serving slow-moving data (financial statements, analyst ratings, peers).
Use short-TTL cache (15–30s) for the live quote endpoint. Don't poll faster than every 15s.
For true streaming feel, use TanStack Query with refetchInterval: 15000 on the client, hitting your own API route.

Data sources (yahoo-finance2 methods)

quote(symbol) — current price, change, market cap, volume, day range
quoteSummary(symbol, { modules: [...] }) — the workhorse. Useful modules:

price, summaryDetail, defaultKeyStatistics
incomeStatementHistory, incomeStatementHistoryQuarterly
balanceSheetHistory, balanceSheetHistoryQuarterly
cashflowStatementHistory, cashflowStatementHistoryQuarterly
earnings, earningsHistory, earningsTrend
recommendationTrend, financialData
insiderTransactions, institutionOwnership


chart(symbol, { period1, period2, interval }) — historical OHLCV for the chart
search(query) — for ticker autocomplete if you add a switcher
trendingSymbols() and dailyGainers() — bonus context

Dashboard sections (build order)

Header card — quote(): price, change %, market cap, status, last-updated stamp
Price chart — chart() w/ range switcher (1D/5D/1M/6M/YTD/1Y/5Y/MAX), volume subchart, MA50/MA200 toggles
Key stats grid — defaultKeyStatistics + summaryDetail
Financial statements — income/balance/cashflow modules; quarterly/annual toggle; YoY deltas
Revenue segmentation — Government vs Commercial, US vs Intl (parse from 10-Q/10-K manually or hardcode latest until you wire SEC EDGAR)
Earnings — earningsHistory + earningsTrend; beat/miss vs estimates; next earnings date
Analyst ratings — recommendationTrend + financialData (targets)
Peer comparison — call quoteSummary for SNOW, MDB, AI, CRM, MSFT and table the multiples
News — yahoo's news endpoint via yahoo-finance2 (search returns news[]) or RSS fallback
Insider/institutional — insiderTransactions, institutionOwnership

Conventions

All API routes return JSON of shape { data, meta: { fetchedAt, source: "yahoo-finance" } } or { error }.
Money values are returned as raw numbers; format in the UI with Intl.NumberFormat.
Percentages stored as decimals (0.0234), formatted as 2.34% in the UI.
Dates are ISO 8601 strings on the wire; convert to Date only in client components.
Use <Suspense> boundaries around each section so a slow Yahoo call doesn't block the page.

Performance / rate limiting

Yahoo Finance is unofficial; assume ~100 req/min before they start throttling.
Cache server-side (Vercel Data Cache via fetch w/ next: { revalidate }, or unstable_cache).
For multi-symbol calls (peer table), batch with Promise.all but cap concurrency at 5.
Add an exponential-backoff retry wrapper around yahoo-finance2 calls.
Disable historical-quotes "notice" with yahooFinance.suppressNotices(['yahooSurvey']) once at boot.

Environment

No API keys needed for yahoo-finance2 itself.
If you add news from a paid source later: NEWS_API_KEY in .env.local and Vercel project env vars.
Set NEXT_PUBLIC_DEFAULT_TICKER=PLTR.

Deployment

Push to main → Vercel auto-deploys.
Preview deploys per PR. Test API routes in preview before merging.
Vercel function region: iad1 (low latency to Yahoo's US endpoints).

Things to NOT do

Do not call yahoo-finance2 from a Client Component or browser fetch.
Do not commit .env.local.
Do not poll the quote endpoint faster than every 15s — Yahoo will start returning 429s.
Do not display data without a "Last updated: HH:MM:SS" timestamp; users assume real-time and will be misled.
Do not skip a disclaimer in the footer ("Data via Yahoo Finance. Not financial advice. May be delayed up to 15 minutes.").

File layout
app/
  layout.tsx
  page.tsx                    # dashboard
  api/
    quote/route.ts
    chart/route.ts
    financials/route.ts
    earnings/route.ts
    analysts/route.ts
    peers/route.ts
    news/route.ts
components/
  header-card.tsx
  price-chart.tsx
  stats-grid.tsx
  financials-table.tsx
  earnings-tracker.tsx
  analyst-card.tsx
  peers-table.tsx
  news-feed.tsx
lib/
  yahoo.ts                    # yahoo-finance2 wrapper + retry/cache
  format.ts                   # currency/percent formatters
  types.ts