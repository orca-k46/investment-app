'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

export function SearchBar() {
  const [symbol, setSymbol] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = symbol.trim().toUpperCase();
    if (trimmed) {
      router.push(`/stock/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-lg">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="ティッカーシンボル (例: AAPL, 7203.T)"
          className="pl-9 bg-secondary/50 border-white/8 focus:border-primary/50 text-sm"
        />
      </div>
      <Button
        type="submit"
        disabled={!symbol.trim()}
        className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-5"
      >
        検索
      </Button>
    </form>
  );
}
