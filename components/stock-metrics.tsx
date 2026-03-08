import { formatPrice, formatMarketCap, formatVolume } from '@/lib/utils';
import type { StockQuote } from '@/types/stock';
import { BarChart2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

interface StockMetricsProps {
  quote: StockQuote;
}

export function StockMetrics({ quote }: StockMetricsProps) {
  const high52 = formatPrice(quote.fiftyTwoWeekHigh, quote.currency);
  const low52 = formatPrice(quote.fiftyTwoWeekLow, quote.currency);
  const pricePct =
    quote.fiftyTwoWeekHigh > quote.fiftyTwoWeekLow
      ? ((quote.regularMarketPrice - quote.fiftyTwoWeekLow) /
          (quote.fiftyTwoWeekHigh - quote.fiftyTwoWeekLow)) *
        100
      : 50;

  const metrics = [
    {
      label: '出来高',
      value: formatVolume(quote.regularMarketVolume),
      icon: <BarChart2 className="w-3.5 h-3.5" />,
    },
    {
      label: '時価総額',
      value: quote.marketCap ? formatMarketCap(quote.marketCap, quote.currency) : '—',
      icon: <DollarSign className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="glass rounded-2xl p-5 space-y-5">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
        主要指標
      </h2>

      {/* 52週レンジ */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <TrendingDown className="w-3 h-3 text-red-400" />
            52週安値
          </span>
          <span className="flex items-center gap-1">
            52週高値
            <TrendingUp className="w-3 h-3 text-emerald-400" />
          </span>
        </div>
        <div className="relative h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-red-500 via-yellow-400 to-emerald-400 rounded-full"
            style={{ width: '100%' }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-primary shadow-lg"
            style={{ left: `calc(${Math.min(Math.max(pricePct, 2), 98)}% - 6px)` }}
          />
        </div>
        <div className="flex justify-between text-xs font-mono font-semibold">
          <span className="text-red-400">{low52}</span>
          <span className="text-emerald-400">{high52}</span>
        </div>
      </div>

      <div className="h-px bg-border" />

      {/* メトリクス */}
      <div className="space-y-3">
        {metrics.map((m) => (
          <div key={m.label} className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {m.icon}
              {m.label}
            </div>
            <span className="text-sm font-semibold tabular-nums">{m.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
