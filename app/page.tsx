import { SearchBar } from '@/components/search-bar';
import { Recommendations } from '@/components/recommendations';

const EXAMPLE_STOCKS = [
  { symbol: '7203.T', name: 'トヨタ自動車', market: '東証', change: '+0.8%' },
  { symbol: '9984.T', name: 'ソフトバンクG', market: '東証', change: '-1.2%' },
  { symbol: '6758.T', name: 'ソニーグループ', market: '東証', change: '+1.5%' },
  { symbol: '8306.T', name: '三菱UFJ FG', market: '東証', change: '+0.3%' },
  { symbol: 'AAPL', name: 'Apple', market: 'NASDAQ', change: '-1.1%' },
  { symbol: 'NVDA', name: 'NVIDIA', market: 'NASDAQ', change: '+3.2%' },
  { symbol: 'MSFT', name: 'Microsoft', market: 'NASDAQ', change: '+0.6%' },
  { symbol: 'TSLA', name: 'Tesla', market: 'NASDAQ', change: '-2.4%' },
];

export default function Home() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <div className="text-center space-y-6 py-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          リアルタイム株価 × AI分析
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent">
          株式投資アドバイザー
        </h1>
        <p className="text-muted-foreground text-base max-w-md mx-auto leading-relaxed">
          日本株・米国株のリアルタイム株価データをAIが分析し、<br />
          投資判断をお届けします
        </p>
        <div className="flex justify-center pt-2">
          <SearchBar />
        </div>
      </div>

      {/* Recommendations */}
      <Recommendations />

      {/* Stock Grid */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            注目銘柄
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {EXAMPLE_STOCKS.map((stock) => {
            const isPositive = stock.change.startsWith('+');
            return (
              <a
                key={stock.symbol}
                href={`/stock/${encodeURIComponent(stock.symbol)}`}
                className="glass rounded-xl p-4 hover:bg-white/5 transition-all duration-200 group"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="font-mono text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                    {stock.symbol}
                  </span>
                  <span className={`text-xs font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stock.change}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground truncate">{stock.name}</div>
                <div className="text-xs text-muted-foreground/60 mt-1">{stock.market}</div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
