import { NextRequest, NextResponse } from 'next/server';
import { getStockQuote, getHistoricalData } from '@/lib/yahoo-finance';

export async function GET(
  _request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  const symbol = decodeURIComponent(params.symbol);

  try {
    const [quote, historical] = await Promise.all([
      getStockQuote(symbol),
      getHistoricalData(symbol),
    ]);

    return NextResponse.json({ quote, historical });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : '不明なエラーが発生しました';
    const status = message.includes('見つかりません') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
