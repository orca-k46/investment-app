import { formatPrice } from '@/lib/utils';
import type { StockQuote } from '@/types/stock';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StockHeaderProps {
  quote: StockQuote;
}

export function StockHeader({ quote }: StockHeaderProps) {
  const isPositive = quote.regularMarketChange >= 0;
  const changeSign = isPositive ? '+' : '';
  const priceFmt = formatPrice(quote.regularMarketPrice, quote.currency);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-2.5 py-0.5 rounded-md bg-secondary text-xs font-mono font-bold text-muted-foreground border border-white/5">
          {quote.symbol}
        </span>
        <span className="px-2 py-0.5 rounded-md bg-secondary text-xs text-muted-foreground border border-white/5">
          {quote.currency}
        </span>
      </div>

      <h1 className="text-xl font-bold text-foreground/90">{quote.shortName}</h1>

      <div className="flex items-end gap-4 flex-wrap">
        <span className="text-5xl font-bold tabular-nums tracking-tight bg-gradient-to-b from-foreground to-foreground/80 bg-clip-text text-transparent">
          {priceFmt}
        </span>

        <div
          className={`flex items-center gap-1.5 text-base font-semibold px-3 py-1 rounded-full ${
            isPositive
              ? 'text-emerald-400 bg-emerald-400/10'
              : 'text-red-400 bg-red-400/10'
          }`}
        >
          {isPositive ? (
            <TrendingUp className="w-4 h-4" />
          ) : (
            <TrendingDown className="w-4 h-4" />
          )}
          <span>
            {changeSign}
            {Math.abs(quote.regularMarketChange).toFixed(2)}
          </span>
          <span className="text-sm opacity-80">
            ({changeSign}
            {quote.regularMarketChangePercent.toFixed(2)}%)
          </span>
        </div>
      </div>
    </div>
  );
}
