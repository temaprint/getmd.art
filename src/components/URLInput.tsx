'use client';

import { useState, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function URLInput() {
  const { url, setUrl, urlPreview, setUrlPreview, setStep, setError, error } = useAppStore();
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isValidUrl = (str: string) => {
    try {
      const u = new URL(str.startsWith('http') ? str : `https://${str}`);
      return u.hostname.includes('.');
    } catch {
      return false;
    }
  };

  const fetchPreview = useCallback(async (inputUrl: string) => {
    const normalized = inputUrl.startsWith('http') ? inputUrl : `https://${inputUrl}`;
    setIsLoadingPreview(true);
    setError(null);

    try {
      const res = await fetch('/api/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalized }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to fetch preview');
      }

      const data = await res.json();
      setUrlPreview(data);
      setStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setUrlPreview(null);
    } finally {
      setIsLoadingPreview(false);
    }
  }, [setUrlPreview, setStep, setError]);

  const handleSubmit = () => {
    if (!url.trim()) return;
    if (!isValidUrl(url)) {
      setError('Please enter a valid URL');
      return;
    }
    fetchPreview(url.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className="animate-bounce-in w-full max-w-2xl space-y-6">
      {/* Hero headline */}
      <div className="text-center space-y-4">
        {/* Floating decorative blobs */}
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center animate-float">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-brand-500 via-accent-pink to-accent-cyan opacity-20 blur-2xl" />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-accent-pink to-accent-cyan text-white shadow-xl shadow-brand-500/30">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
        </div>

        <h1 className="text-5xl font-black tracking-tight sm:text-6xl md:text-7xl">
          <span className="text-text-primary">Any site to{' '}</span>
          <span className="gradient-text">
            DESIGN.md
          </span>
        </h1>
        <p className="mx-auto max-w-md text-lg text-text-secondary leading-relaxed">
          Extract structure <span className="text-accent-pink font-medium">&</span> art direction from any website.
          <br />
          <span className="text-sm text-text-tertiary">Not just a parser — a creative eye.</span>
        </p>
      </div>

      {/* Input */}
      <div className={`relative rounded-2xl transition-all duration-500 ${
        isFocused ? 'animate-glow' : ''
      }`}>
        <div className={`rounded-2xl border-2 transition-all duration-300 ${
          isFocused
            ? 'border-brand-400 bg-white shadow-[0_0_0_4px_rgba(108,79,255,0.08)]'
            : 'border-border hover:border-brand-300'
        } ${error ? '!border-accent-red !shadow-[0_0_0_4px_rgba(239,68,68,0.1)]' : ''}`}>
          <div className="flex items-center gap-3 px-5 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-50 to-brand-100 dark:from-brand-500/10 dark:to-brand-400/5">
              {isLoadingPreview ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-400 border-t-transparent" />
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-500">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              )}
            </div>

            <input
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError(null);
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="Paste any website URL..."
              className="flex-1 bg-transparent text-lg font-medium text-text-primary outline-none placeholder:text-text-tertiary/60"
            />

            <button
              onClick={handleSubmit}
              disabled={!url.trim() || isLoadingPreview}
              className="btn-neon flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 via-brand-600 to-accent-pink px-6 text-sm font-semibold text-white disabled:opacity-40 disabled:hover:transform-none disabled:hover:shadow-none"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
              Extract
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="animate-bounce-in flex items-center gap-2 rounded-xl bg-accent-red/10 border border-accent-red/20 px-4 py-3 text-sm font-medium text-accent-red">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      {urlPreview && !error && (
        <div className="animate-bounce-in glass flex items-center gap-3 rounded-2xl border border-brand-200/50 p-4 shadow-lg shadow-brand-500/5">
          {urlPreview.favicon && (
            <img
              src={urlPreview.favicon}
              alt=""
              width={36}
              height={36}
              className="shrink-0 rounded-xl ring-2 ring-brand-100"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-text-primary">{urlPreview.title}</p>
            <p className="truncate text-xs text-text-tertiary">{urlPreview.url}</p>
          </div>
          <div className="flex h-7 items-center rounded-full bg-accent-green/15 px-3 text-xs font-bold text-accent-green">
            Ready
          </div>
        </div>
      )}
    </div>
  );
}
