'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { StockQuote, HistoricalDataPoint, AIAnalysis, Recommendation } from '@/types/stock';
import { Sparkles, AlertTriangle, RefreshCw, ShieldCheck, ShieldAlert, Shield } from 'lucide-react';

interface AIAnalysisProps {
  quote: StockQuote;
  historical: HistoricalDataPoint[];
}

const recommendationConfig: Record<
  Recommendation,
  { color: string; bg: string; border: string; glow: string; icon: string }
> = {
  '投資すべき': {
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/8',
    border: 'border-emerald-400/25',
    glow: 'shadow-[0_0_30px_rgba(16,185,129,0.12)]',
    icon: '📈',
  },
  様子見: {
    color: 'text-amber-400',
    bg: 'bg-amber-400/8',
    border: 'border-amber-400/25',
    glow: 'shadow-[0_0_30px_rgba(251,191,36,0.12)]',
    icon: '⏳',
  },
  '投資すべきでない': {
    color: 'text-red-400',
    bg: 'bg-red-400/8',
    border: 'border-red-400/25',
    glow: 'shadow-[0_0_30px_rgba(239,68,68,0.12)]',
    icon: '📉',
  },
};

const riskConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  low: { label: '低リスク', color: 'text-emerald-400', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  medium: { label: '中リスク', color: 'text-amber-400', icon: <Shield className="w-3.5 h-3.5" /> },
  high: { label: '高リスク', color: 'text-red-400', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
};

export function AIAnalysisPanel({ quote, historical }: AIAnalysisProps) {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quote, historical }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '分析に失敗しました');
      }
      const data: AIAnalysis = await res.json();
      setAnalysis(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : '予期しないエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  const rec = analysis ? recommendationConfig[analysis.recommendation] : null;
  const risk = analysis ? riskConfig[analysis.riskLevel] : null;

  return (
    <div className="glass rounded-2xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-primary/15 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
          </div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            AI投資分析
          </h2>
        </div>
        {analysis && (
          <button
            onClick={handleAnalyze}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            再分析
          </button>
        )}
      </div>

      {!analysis && !loading && !error && (
        <Button
          onClick={handleAnalyze}
          className="w-full h-12 bg-primary/15 hover:bg-primary/25 text-primary border border-primary/20 font-semibold text-sm transition-all duration-200"
          variant="outline"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          AIで分析する
        </Button>
      )}

      {loading && (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full bg-secondary/50" />
          <Skeleton className="h-3 w-3/4 bg-secondary/50" />
          <Skeleton className="h-3 w-full bg-secondary/50" />
          <Skeleton className="h-3 w-5/6 bg-secondary/50" />
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 text-red-400 text-xs bg-red-400/8 border border-red-400/20 p-3 rounded-xl">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {analysis && rec && risk && (
        <div className="space-y-4">
          {/* 判定カード */}
          <div className={`rounded-xl p-4 border ${rec.bg} ${rec.border} ${rec.glow}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{rec.icon}</span>
                <span className={`text-xl font-bold ${rec.color}`}>
                  {analysis.recommendation}
                </span>
              </div>
              <div className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-secondary ${risk.color}`}>
                {risk.icon}
                {risk.label}
              </div>
            </div>
          </div>

          {/* 分析理由 */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              分析理由
            </h3>
            <p className="text-sm text-foreground/75 leading-relaxed">
              {analysis.reasoning}
            </p>
          </div>

          <div className="h-px bg-border" />

          {/* キーポイント */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              重要ポイント
            </h3>
            <ul className="space-y-2">
              {analysis.keyPoints.map((point, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${rec.bg} ${rec.color} border ${rec.border}`}>
                    {i + 1}
                  </span>
                  <span className="text-foreground/70 leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
