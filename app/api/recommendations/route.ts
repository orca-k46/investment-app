import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { getStockQuote, getHistoricalData } from '@/lib/yahoo-finance';

const client = new Anthropic();

const WATCH_LIST = [
  // 日本株
  { symbol: '7203.T', name: 'トヨタ自動車' },
  { symbol: '9984.T', name: 'ソフトバンクG' },
  { symbol: '6758.T', name: 'ソニーグループ' },
  { symbol: '8306.T', name: '三菱UFJ FG' },
  { symbol: '6861.T', name: 'キーエンス' },
  { symbol: '4063.T', name: '信越化学' },
  // 米国株
  { symbol: 'NVDA', name: 'NVIDIA' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'AAPL', name: 'Apple' },
  { symbol: 'AMZN', name: 'Amazon' },
  { symbol: 'META', name: 'Meta' },
  { symbol: 'GOOGL', name: 'Alphabet' },
];

export interface StockPick {
  rank: number;
  symbol: string;
  name: string;
  price: string;
  changePercent: string;
  isPositive: boolean;
  currency: string;
  reason: string;
  horizon: '短期' | '中期' | '長期';
}

export interface RecommendationsResult {
  picks: StockPick[];
  marketOverview: string;
  updatedAt: string;
}

export async function GET() {
  try {
    // 全銘柄のquoteを並列取得
    const results = await Promise.allSettled(
      WATCH_LIST.map(async ({ symbol, name }) => {
        const [quote, historical] = await Promise.all([
          getStockQuote(symbol),
          getHistoricalData(symbol, 3), // 3ヶ月分
        ]);
        const sorted = [...historical].sort((a, b) => a.date.localeCompare(b.date));
        const returnPct =
          sorted.length >= 2
            ? ((sorted[sorted.length - 1].close - sorted[0].close) / sorted[0].close) * 100
            : 0;
        return { symbol, name, quote, returnPct };
      })
    );

    const stocks = results
      .filter((r): r is PromiseFulfilledResult<typeof r extends PromiseFulfilledResult<infer T> ? T : never> => r.status === 'fulfilled')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((r: any) => r.value);

    if (stocks.length === 0) {
      return NextResponse.json({ error: '株価データの取得に失敗しました' }, { status: 500 });
    }

    // Claudeへのプロンプト
    const stockSummary = stocks
      .map(
        ({ symbol, name, quote, returnPct }) =>
          `${symbol} (${name}): 現在値=${quote.currency === 'JPY' ? `¥${Math.round(quote.regularMarketPrice).toLocaleString('ja-JP')}` : `$${quote.regularMarketPrice.toFixed(2)}`}, 前日比=${quote.regularMarketChangePercent.toFixed(2)}%, 3ヶ月リターン=${returnPct.toFixed(2)}%, 52週高値比=${(((quote.regularMarketPrice - quote.fiftyTwoWeekHigh) / quote.fiftyTwoWeekHigh) * 100).toFixed(1)}%`
      )
      .join('\n');

    const prompt = `あなたはプロの株式アナリストです。以下の銘柄データから、現時点で最も投資妙味がある上位3銘柄を選んでください。

## 銘柄一覧
${stockSummary}

## 回答形式
純粋なJSONのみで返してください（コードブロック不要）:
{
  "picks": [
    {
      "rank": 1,
      "symbol": "ティッカー",
      "reason": "50〜100文字の推奨理由（日本語）",
      "horizon": "短期" | "中期" | "長期"
    },
    { "rank": 2, ... },
    { "rank": 3, ... }
  ],
  "marketOverview": "現在の市場環境についての一言コメント（50文字程度、日本語）"
}`;

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';
    const jsonStr = text.replace(/```json?\n?/g, '').replace(/```\n?/g, '').trim();
    const aiResult = JSON.parse(jsonStr);

    // AIの選択にquoteデータを付与
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const picks: StockPick[] = aiResult.picks.map((pick: any) => {
      const stock = stocks.find((s) => s.symbol === pick.symbol);
      const quote = stock?.quote;
      const isPositive = (quote?.regularMarketChangePercent ?? 0) >= 0;
      const fmt = (v: number, currency: string) =>
        currency === 'JPY' ? `¥${Math.round(v).toLocaleString('ja-JP')}` : `$${v.toFixed(2)}`;

      return {
        rank: pick.rank,
        symbol: pick.symbol,
        name: stock?.name ?? pick.symbol,
        price: quote ? fmt(quote.regularMarketPrice, quote.currency) : '—',
        changePercent: `${isPositive ? '+' : ''}${(quote?.regularMarketChangePercent ?? 0).toFixed(2)}%`,
        isPositive,
        currency: quote?.currency ?? 'USD',
        reason: pick.reason,
        horizon: pick.horizon,
      };
    });

    const result: RecommendationsResult = {
      picks,
      marketOverview: aiResult.marketOverview,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : '不明なエラーが発生しました';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
