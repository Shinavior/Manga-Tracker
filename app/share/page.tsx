'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Share2, Check, AlertTriangle } from 'lucide-react';
import { extractUrlFromSharePayload } from '@/lib/utils/share';

interface SaveSuccessData {
  action: 'created' | 'updated' | 'noop';
  wentBackward: boolean;
  series: {
    id: string;
    title: string;
    coverUrl: string | null;
    status: string;
    tags: string[];
    confidence: string;
    needsReview: boolean;
  };
  chapter: {
    id: string;
    url: string;
    label: string;
    number: number | null;
  };
}

function ShareContent() {
  const searchParams = useSearchParams();

  const rawUrl = searchParams.get('url');
  const rawText = searchParams.get('text');
  const rawTitle = searchParams.get('title');
  const apiKey = searchParams.get('k') || searchParams.get('token');

  const [extractedUrl, setExtractedUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveResult, setSaveResult] = useState<SaveSuccessData | null>(null);

  useEffect(() => {
    const found = extractUrlFromSharePayload(rawUrl, rawText, rawTitle);
    if (found) {
      setExtractedUrl(found);
      performSave(found);
    }
  }, [rawUrl, rawText, rawTitle]);

  const performSave = async (targetUrl: string) => {
    if (!targetUrl) return;
    setLoading(true);
    setError(null);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const res = await fetch(`/api/save${apiKey ? `?k=${encodeURIComponent(apiKey)}` : ''}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ url: targetUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to save manga chapter');
      }

      setSaveResult(data);
    } catch (err: unknown) {
      const e = err as Error;
      setError(e.message || 'An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (extractedUrl.trim()) {
      performSave(extractedUrl.trim());
    }
  };

  return (
    <div className="max-w-xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 mb-3 border border-rose-500/20">
          <Share2 className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Save Shared Chapter</h1>
        <p className="text-sm text-muted-foreground mt-1">Add a shared manga chapter URL to your library</p>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="bg-card border border-border rounded-2xl p-8 text-center shadow-sm">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-rose-500 border-t-transparent mb-4"></div>
          <h3 className="text-lg font-medium text-foreground">Saving Chapter...</h3>
          <p className="text-xs text-muted-foreground mt-1 truncate max-w-sm mx-auto">{extractedUrl}</p>
        </div>
      )}

      {/* Success result */}
      {!loading && saveResult && (
        <div className="bg-card border border-emerald-500/30 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                {saveResult.action === 'created' ? 'New Series Added' : 'Chapter Updated'}
              </span>
              <h2 className="text-lg font-bold text-foreground leading-tight mt-0.5">
                {saveResult.series.title}
              </h2>
            </div>
          </div>

          <div className="bg-background rounded-xl p-4 border border-border flex items-center gap-4">
            {saveResult.series.coverUrl && (
              <img
                src={saveResult.series.coverUrl}
                alt={saveResult.series.title}
                referrerPolicy="no-referrer"
                className="w-14 h-20 object-cover rounded-lg bg-muted border border-border flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-xs text-muted-foreground">Current Chapter</div>
              <div className="text-base font-semibold text-rose-600 dark:text-rose-400 truncate">
                {saveResult.chapter.label}
              </div>
              <div className="text-xs text-muted-foreground mt-1 truncate">
                {saveResult.chapter.url}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <a
              href={saveResult.chapter.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-sm text-center transition-colors"
            >
              Open Chapter
            </a>
            <Link
              href="/"
              className="flex-1 py-2.5 px-4 rounded-xl bg-background hover:bg-card-hover text-foreground font-medium text-sm text-center transition-colors border border-border"
            >
              Go to Library
            </Link>
          </div>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="bg-card border border-rose-500/30 rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-rose-600 dark:text-rose-400">Failed to Save</h3>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Manual URL Input / Retry fallback */}
      {!loading && !saveResult && (
        <form onSubmit={handleManualSubmit} className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Manga or Chapter URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              required
              placeholder="https://mangadex.org/chapter/..."
              value={extractedUrl}
              onChange={(e) => setExtractedUrl(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:border-rose-500 transition-colors"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-sm transition-colors"
            >
              Save
            </button>
          </div>
          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              &larr; Back to Library
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

export default function SharePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-xl mx-auto py-12 px-4 text-center text-muted-foreground">
          Loading share receiver...
        </div>
      }
    >
      <ShareContent />
    </Suspense>
  );
}
