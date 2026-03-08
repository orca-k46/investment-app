import type { Metadata } from 'next';
import { Noto_Sans_JP } from 'next/font/google';
import './globals.css';

const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: '株式投資アドバイザー',
  description: 'AI powered stock investment advisor for Japanese and US stocks',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className="dark">
      <body className={notoSansJP.className}>
        <nav className="sticky top-0 z-10 border-b border-white/5 bg-background/80 backdrop-blur-xl">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
              <span className="text-primary text-sm font-bold">AI</span>
            </div>
            <a href="/" className="font-bold text-base tracking-tight text-foreground">
              株式投資アドバイザー
            </a>
          </div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
