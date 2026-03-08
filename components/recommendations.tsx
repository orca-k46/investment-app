'use client';

import { useState } from 'react';
import { Sparkles, TrendingUp, TrendingDown, AlertTriangle, RefreshCw, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { RecommendationsResult } from '@/app/api/recommendations/route';

const horizonColor: Record<string, string> = {
  短期: 'text-sky-400 bg-sky-400/10 border-sky-400/20',
  中期: 'text-violet-400 bg-violet-400/10 border-violet-400/20',
  長期: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
};

const rankGradient = [
  'from-amber-400/20 to-amber-400/5 border-amber-400/20',
  'from-slate-400/15 to-slate-400/5 border-slate-400/15',
  'from-orange-700/15 to-orange-700/5 border-orange-700/15',
];

const rankLabel = ['🥇', '🥈', '🥉'];

export function Recommendations() {
  const [data, setData] = useState<RecommendationsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/recommendations');
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || '取得に失敗しました');
      }
      setData(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : '予期しないエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            AI おすすめ投資先
          </span>
          <div className="h-px w-12 bg-border" />
        </div>
        {data && (
          <button
            onClick={fetchRecommendations}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            更新
          </button>
        )}
      </div>

      {/* 未取得 */}
      {!data && !loading && !error && (
        <div className="glass rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium mb-1">12銘柄をAIが分析して上位3つをご提案</p>
            <p className="text-xs text-muted-foreground">日本株6銘柄 + 米国株6銘柄の中から選定</p>
          </div>
          <Button
            onClick={fetchRecommendations}
            className="bg-primary/15 hover:bg-primary/25 text-primary border border-primary/20 font-semibold"
            variant="outline"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            おすすめを見る
          </Button>
        </div>
      )}

      {/* ローディング */}
      {loading && (
        <div className="glass rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
            12銘柄を分析中...
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="w-12 h-12 rounded-xl bg-secondary/50 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3 bg-secondary/50" />
                <Skeleton className="h-3 w-full bg-secondary/50" />
                <Skeleton className="h-3 w-4/5 bg-secondary/50" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* エラー */}
      {error && (
        <div className="glass rounded-2xl p-5 space-y-3">
          <div className="flex items-start gap-2 text-red-400 text-xs bg-red-400/8 border border-red-400/20 p-3 rounded-xl">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            onClick={fetchRecommendations}
            variant="outline"
            size="sm"
            className="w-full text-xs"
          >
            再試行
          </Button>
        </div>
      )}

      {/* 結果 */}
      {data && !loading && (
        <div className="space-y-3">
          {/* 市場概況 */}
          <div className="glass rounded-xl px-4 py-3 flex items-start gap-2">
            <Sparkles className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">{data.marketOverview}</p>
          </div>

          {/* ランキング */}
          {data.picks.map((pick) => (
            <a
              key={pick.symbol}
              href={`/stock/${encodeURIComponent(pick.symbol)}`}
              className={`block glass rounded-2xl p-4 bg-gradient-to-r border hover:brightness-110 transition-all duration-200 ${rankGradient[pick.rank - 1]}`}
            >
              <div className="flex items-start gap-4">
                {/* ランク */}
                <div className="text-2xl shrink-0 mt-0.5">{rankLabel[pick.rank - 1]}</div>

                {/* メイン情報 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-mono text-sm font-bold">{pick.symbol}</span>
                    <span className="text-sm text-muted-foreground">{pick.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${horizonColor[pick.horizon]}`}>
                      {pick.horizon}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{pick.reason}</p>
                </div>

                {/* 価格 */}
                <div className="text-right shrink-0">
                  <div className="font-mono font-bold text-sm">{pick.price}</div>
                  <div className={`flex items-center justify-end gap-0.5 text-xs font-semibold mt-0.5 ${pick.isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                    {pick.isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {pick.changePercent}
                  </div>
                </div>
              </div>
            </a>
          ))}

          {/* 更新時刻 */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground/50 justify-end">
            <Clock className="w-3 h-3" />
            {new Date(data.updatedAt).toLocaleString('ja-JP')} 時点
          </div>
        </div>
      )}
    </div>
  );
}
