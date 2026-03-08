'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { HistoricalDataPoint } from '@/types/stock';

interface PriceChartProps {
  data: HistoricalDataPoint[];
  currency: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label, currency }: any) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value as number;
  const fmt = currency === 'JPY'
    ? `¥${Math.round(value).toLocaleString('ja-JP')}`
    : `$${value.toFixed(2)}`;
  return (
    <div className="bg-card border border-white/10 rounded-lg px-3 py-2 shadow-xl text-xs">
      <div className="text-muted-foreground mb-0.5">
        {new Date(label).toLocaleDateString('ja-JP')}
      </div>
      <div className="font-bold text-foreground text-sm">{fmt}</div>
    </div>
  );
}

export function PriceChart({ data, currency }: PriceChartProps) {
  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));

  const formatTick = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  const formatYAxis = (value: number) =>
    currency === 'JPY'
      ? `¥${Math.round(value).toLocaleString('ja-JP')}`
      : `$${value.toFixed(0)}`;

  const minVal = Math.min(...sorted.map((d) => d.low));
  const maxVal = Math.max(...sorted.map((d) => d.high));
  const padding = (maxVal - minVal) * 0.08;

  const isPositive =
    sorted.length > 1 && sorted[sorted.length - 1].close >= sorted[0].close;

  const color = isPositive ? '#10b981' : '#ef4444';

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          株価チャート
        </h2>
        <span className="text-xs text-muted-foreground/60">過去6ヶ月</span>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={sorted} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.2} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatTick}
            interval="preserveStartEnd"
            tick={{ fontSize: 10, fill: 'rgba(148,163,184,0.6)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[minVal - padding, maxVal + padding]}
            tickFormatter={formatYAxis}
            tick={{ fontSize: 10, fill: 'rgba(148,163,184,0.6)' }}
            axisLine={false}
            tickLine={false}
            width={currency === 'JPY' ? 75 : 65}
          />
          <Tooltip content={<CustomTooltip currency={currency} />} />
          <Area
            type="monotone"
            dataKey="close"
            stroke={color}
            strokeWidth={2}
            fill="url(#colorPrice)"
            dot={false}
            activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
