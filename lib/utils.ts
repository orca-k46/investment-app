import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency: string): string {
  if (currency === 'JPY') {
    return `¥${Math.round(price).toLocaleString('ja-JP')}`;
  }
  return `$${price.toFixed(2)}`;
}

export function formatMarketCap(value: number, currency: string): string {
  if (currency === 'JPY') {
    if (value >= 1e12) return `${(value / 1e12).toFixed(2)}兆円`;
    if (value >= 1e8) return `${(value / 1e8).toFixed(0)}億円`;
    return `${value.toLocaleString('ja-JP')}円`;
  }
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${value.toLocaleString()}`;
}

export function formatVolume(volume: number): string {
  if (volume >= 1e8) return `${(volume / 1e8).toFixed(2)}億`;
  if (volume >= 1e4) return `${(volume / 1e4).toFixed(0)}万`;
  return volume.toLocaleString();
}
