export interface ApiResponse<T> {
  data: T;
  meta: { fetchedAt: string; source: string };
}

export interface ApiError {
  error: string;
}

export interface QuoteData {
  symbol: string;
  shortName: string;
  regularMarketPrice: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
  regularMarketVolume: number;
  regularMarketDayHigh: number;
  regularMarketDayLow: number;
  regularMarketOpen: number;
  previousClose: number;
  marketCap: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  marketState: string;
  exchangeName: string;
}

export interface ChartBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface KeyStat {
  label: string;
  value: string;
  raw?: number;
}

export interface FinancialRow {
  label: string;
  values: (number | null)[];
  isHeader?: boolean;
}

export interface FinancialStatement {
  periods: string[];
  rows: FinancialRow[];
}

export interface EarningsHistoryItem {
  period: string;
  actual: number | null;
  estimate: number | null;
  surprise: number | null;
  surprisePercent: number | null;
}

export interface EarningsData {
  history: EarningsHistoryItem[];
  nextEarningsDate: string | null;
  nextEarningsEstimate: number | null;
}

export interface AnalystData {
  targetLow: number;
  targetHigh: number;
  targetMean: number;
  targetMedian: number;
  currentPrice: number;
  recommendation: string;
  strongBuy: number;
  buy: number;
  hold: number;
  sell: number;
  strongSell: number;
}

export interface PeerRow {
  symbol: string;
  name: string;
  price: number;
  marketCap: number;
  peRatio: number | null;
  psRatio: number | null;
  revenueGrowth: number | null;
  grossMargin: number | null;
}

export interface NewsItem {
  title: string;
  link: string;
  publisher: string;
  providerPublishTime: number;
  thumbnail?: string;
}
