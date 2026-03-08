import { notFound } from 'next/navigation';
import { getStockQuote, getHistoricalData } from '@/lib/yahoo-finance';
import { StockHeader } from '@/components/stock-header';
import { StockMetrics } from '@/components/stock-metrics';
import { PriceChart } from '@/components/price-chart';
import { AIAnalysisPanel } from '@/components/ai-analysis';
import { SearchBar } from '@/components/search-bar';

interface Props {
  params: { symbol: string };
}

export default async function StockPage({ params }: Props) {
  const symbol = decodeURIComponent(params.symbol);

  let quote, historical;
  try {
    [quote, historical] = await Promise.all([
      getStockQuote(symbol),
      getHistoricalData(symbol),
    ]);
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.includes('見つかりません') || message.includes('No fundamentals')) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-4 pb-2 border-b border-white/5">
        <div className="flex-1">
          <StockHeader quote={quote} />
        </div>
        <div className="sm:w-72 shrink-0">
          <SearchBar />
        </div>
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <PriceChart data={historical} currency={quote.currency} />
          <AIAnalysisPanel quote={quote} historical={historical} />
        </div>
        <div className="space-y-4">
          <StockMetrics quote={quote} />
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const symbol = decodeURIComponent(params.symbol);
  return {
    title: `${symbol} - 株式投資アドバイザー`,
  };
}
