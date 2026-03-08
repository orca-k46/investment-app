// eslint-disable-next-line @typescript-eslint/no-require-imports
const YahooFinance = require('yahoo-finance2').default;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const yf: any = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

import type { StockQuote, HistoricalDataPoint } from '@/types/stock';

export async function getStockQuote(symbol: string): Promise<StockQuote> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const quote: Record<string, any> = await yf.quote(symbol);

  if (!quote || !quote.regularMarketPrice) {
    throw new Error(`銘柄 ${symbol} のデータが見つかりませんでした`);
  }

  const isJapanese = symbol.toUpperCase().endsWith('.T');

  return {
    symbol: quote.symbol,
    shortName: quote.shortName || quote.longName || symbol,
    longName: quote.longName,
    regularMarketPrice: quote.regularMarketPrice,
    regularMarketChange: quote.regularMarketChange ?? 0,
    regularMarketChangePercent: quote.regularMarketChangePercent ?? 0,
    regularMarketVolume: quote.regularMarketVolume ?? 0,
    marketCap: quote.marketCap,
    fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh ?? 0,
    fiftyTwoWeekLow: quote.fiftyTwoWeekLow ?? 0,
    currency: quote.currency ?? (isJapanese ? 'JPY' : 'USD'),
    isJapanese,
  };
}

export async function getHistoricalData(
  symbol: string,
  months = 6
): Promise<HistoricalDataPoint[]> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result: any[] = await yf.historical(symbol, {
    period1: startDate,
    period2: endDate,
    interval: '1d',
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return result.map((row: any) => ({
    date: row.date.toISOString().split('T')[0],
    open: row.open ?? 0,
    high: row.high ?? 0,
    low: row.low ?? 0,
    close: row.close ?? 0,
    volume: row.volume ?? 0,
  }));
}
