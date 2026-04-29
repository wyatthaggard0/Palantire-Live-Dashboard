import { Suspense } from "react";
import HeaderCard from "@/components/header-card";
import PriceChart from "@/components/price-chart";
import StatsGrid from "@/components/stats-grid";
import FinancialsTable from "@/components/financials-table";
import EarningsTracker from "@/components/earnings-tracker";
import AnalystCard from "@/components/analyst-card";
import PeersTable from "@/components/peers-table";
import NewsFeed from "@/components/news-feed";

function SectionSkeleton({ height = 200 }: { height?: number }) {
  return (
    <div
      className="rounded-xl border border-[#1e1e2e] bg-[#111118] animate-pulse"
      style={{ height }}
    />
  );
}

export default function DashboardPage() {
  const ticker = process.env.NEXT_PUBLIC_DEFAULT_TICKER ?? "PLTR";

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-slate-200">
      <div className="max-w-screen-2xl mx-auto px-4 py-6 space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
              {ticker[0]}
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">{ticker} Financial Dashboard</h1>
              <p className="text-xs text-slate-500">Data via Yahoo Finance · Refreshes every 15s</p>
            </div>
          </div>
        </div>

        {/* Header / Live Quote */}
        <Suspense fallback={<SectionSkeleton height={160} />}>
          <HeaderCard />
        </Suspense>

        {/* Price Chart */}
        <Suspense fallback={<SectionSkeleton height={440} />}>
          <PriceChart />
        </Suspense>

        {/* Key Statistics */}
        <Suspense fallback={<SectionSkeleton height={300} />}>
          <StatsGrid />
        </Suspense>

        {/* Financials + Earnings side-by-side on wide screens */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2">
            <Suspense fallback={<SectionSkeleton height={360} />}>
              <FinancialsTable />
            </Suspense>
          </div>
          <div>
            <Suspense fallback={<SectionSkeleton height={360} />}>
              <EarningsTracker />
            </Suspense>
          </div>
        </div>

        {/* Analysts + Peers side-by-side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <Suspense fallback={<SectionSkeleton height={280} />}>
            <AnalystCard />
          </Suspense>
          <Suspense fallback={<SectionSkeleton height={280} />}>
            <PeersTable />
          </Suspense>
        </div>

        {/* News */}
        <Suspense fallback={<SectionSkeleton height={400} />}>
          <NewsFeed />
        </Suspense>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-600 pb-6 pt-2 border-t border-[#1e1e2e]">
          Data via Yahoo Finance. Not financial advice. Prices may be delayed up to 15 minutes.
        </footer>
      </div>
    </main>
  );
}
