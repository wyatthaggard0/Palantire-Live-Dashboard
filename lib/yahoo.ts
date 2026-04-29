/* eslint-disable @typescript-eslint/no-explicit-any */
import YahooFinance from "yahoo-finance2";

const yf = new (YahooFinance as any)({ suppressNotices: ["yahooSurvey"] });

async function withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries - 1) {
        await new Promise((r) => setTimeout(r, Math.pow(2, i) * 500));
      }
    }
  }
  throw lastError;
}

export function getQuote(symbol: string): Promise<any> {
  return withRetry(() => yf.quote(symbol));
}

export function getQuoteSummary(symbol: string, modules: string[]): Promise<any> {
  return withRetry(() => yf.quoteSummary(symbol, { modules }));
}

export function getChart(
  symbol: string,
  period1: string | Date,
  period2: string | Date,
  interval: string
): Promise<any> {
  return withRetry(() => yf.chart(symbol, { period1, period2, interval }));
}

export function getSearch(query: string): Promise<any> {
  return withRetry(() => yf.search(query));
}

export function meta() {
  return { fetchedAt: new Date().toISOString(), source: "yahoo-finance" };
}
