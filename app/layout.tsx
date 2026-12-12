import type { Metadata } from 'next';
import './globals.css';
import { PreferencesProvider } from '@/lib/preferences-context';
import { HeaderNavbar } from '@/components/header-navbar';
import { Analytics } from '@vercel/analytics/react';

export const metadata: Metadata = {
  title: 'Manga Tracker — Smart Chapter Ingestion & Library',
  description: 'Never lose your place. Auto-merges chapters into series with one-tap continue reading.',
  manifest: '/manifest.json',
  referrer: 'no-referrer',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-background text-foreground antialiased selection:bg-rose-600 selection:text-white transition-colors duration-200">
        <PreferencesProvider>
          {/* Top Beta Banner */}
          <div className="bg-card border-b border-border px-4 py-1.5 text-center text-xs text-muted-foreground font-medium flex items-center justify-center gap-2">
            <span>
              Manga Tracker <strong className="text-foreground">v0.1.0</strong> — Found a bug or have an idea?{' '}
              <a href="/settings#feedback" className="underline underline-offset-2 font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300">
                Send feedback
              </a>
            </span>
          </div>
          <HeaderNavbar />
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <Analytics />
        </PreferencesProvider>
      </body>
    </html>
  );
}

