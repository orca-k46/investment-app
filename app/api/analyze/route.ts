import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { StockQuote, HistoricalDataPoint, AIAnalysis } from '@/types/stock';

const client = new Anthropic();

function calcMetrics(historical: HistoricalDataPoint[]) {
  if (historical.length < 2) return { returnPct: 0, volatility: 0 };

  const sorted = [...historical].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0].close;
  const last = sorted[sorted.length - 1].close;
  const returnPct = ((last - first) / first) * 100;

  const dailyReturns = sorted.slice(1).map((d, i) => {
    const prev = sorted[i].close;
    return (d.close - prev) / prev;
  });
  const mean = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
  const variance =
    dailyReturns.reduce((a, b) => a + (b - mean) ** 2, 0) / dailyReturns.length;
  const volatility = Math.sqrt(variance) * 100;

  return { returnPct, volatility };
}

function buildPriceTable(historical: HistoricalDataPoint[], currency: string): string {
  const sorted = [...historical].sort((a, b) => b.date.localeCompare(a.date));
  const recent = sorted.slice(0, 10);
  const fmt = (v: number) =>
    currency === 'JPY' ? `¥${Math.round(v).toLocaleString('ja-JP')}` : `$${v.toFixed(2)}`;

  const rows = recent.map(
    (d) => `${d.date}: 始値${fmt(d.open)} 高値${fmt(d.high)} 安値${fmt(d.low)} 終値${fmt(d.close)} 出来高${d.volume.toLocaleString()}`
  );
  return rows.join('\n');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { quote, historical } = body as { quote: StockQuote; historical: HistoricalDataPoint[] };

    const { returnPct, volatility } = calcMetrics(historical);
    const priceTable = buildPriceTable(historical, quote.currency);

    const prompt = `あなたは経験豊富な株式投資アナリストです。以下の株価データを分析し、投資判断を提供してください。

## 銘柄情報
- 銘柄名: ${quote.longName || quote.shortName}
- ティッカー: ${quote.symbol}
- 現在値: ${quote.currency === 'JPY' ? `¥${Math.round(quote.regularMarketPrice).toLocaleString('ja-JP')}` : `$${quote.regularMarketPrice.toFixed(2)}`}
- 前日比: ${quote.regularMarketChange >= 0 ? '+' : ''}${quote.regularMarketChange.toFixed(2)} (${quote.regularMarketChangePercent.toFixed(2)}%)
- 52週高値: ${quote.currency === 'JPY' ? `¥${Math.round(quote.fiftyTwoWeekHigh).toLocaleString('ja-JP')}` : `$${quote.fiftyTwoWeekHigh.toFixed(2)}`}
- 52週安値: ${quote.currency === 'JPY' ? `¥${Math.round(quote.fiftyTwoWeekLow).toLocaleString('ja-JP')}` : `$${quote.fiftyTwoWeekLow.toFixed(2)}`}

## 定量指標（過去6ヶ月）
- 6ヶ月リターン: ${returnPct.toFixed(2)}%
- 日次ボラティリティ: ${volatility.toFixed(3)}%

## 直近10営業日の株価
${priceTable}

## 回答形式
以下のJSON形式のみで回答してください（コードブロック不要）:
{
  "recommendation": "投資すべき" | "様子見" | "投資すべきでない",
  "riskLevel": "low" | "medium" | "high",
  "reasoning": "200〜400文字の分析理由（日本語）",
  "keyPoints": ["ポイント1", "ポイント2", "ポイント3"]
}`;

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';
    const jsonStr = text.replace(/```json?\n?/g, '').replace(/```\n?/g, '').trim();
    const analysis: AIAnalysis = JSON.parse(jsonStr);

    return NextResponse.json(analysis);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : '分析中にエラーが発生しました';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
