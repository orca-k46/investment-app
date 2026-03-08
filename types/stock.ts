export type Recommendation = '投資すべき' | '様子見' | '投資すべきでない';

export interface StockQuote {
  symbol: string;
  shortName: string;
  longName?: string;
  regularMarketPrice: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
  regularMarketVolume: number;
  marketCap?: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  currency: string;
  isJapanese: boolean;
}

export interface HistoricalDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface AIAnalysis {
  recommendation: Recommendation;
  riskLevel: 'low' | 'medium' | 'high';
  reasoning: string;
  keyPoints: string[];
}
