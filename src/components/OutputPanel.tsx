'use client';

import { useState, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function OutputPanel() {
  const {
    generatedMarkdown,
    isGenerating,
    urlPreview,
    saveToLibrary,
    selectedOptions,
    modelTarget,
    resetWorkflow,
  } = useAppStore();

  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(generatedMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [generatedMarkdown]);

  const handleSave = useCallback(() => {
    if (!urlPreview) return;
    saveToLibrary({
      url: urlPreview.url,
      title: urlPreview.title,
      favicon: urlPreview.favicon,
      markdown: generatedMarkdown,
      extractionOptions: selectedOptions,
      modelTarget,
      favorite: false,
      tags: selectedOptions.filter((o) => o !== 'full'),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [urlPreview, generatedMarkdown, selectedOptions, modelTarget, saveToLibrary]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([generatedMarkdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'DESIGN.md';
    a.click();
    URL.revokeObjectURL(url);
  }, [generatedMarkdown]);

  if (isGenerating) {
    return (
      <div className="animate-fade-in flex w-full max-w-4xl flex-col items-center gap-8 py-20">
        <div className="relative">
          {/* Outer glow ring */}
          <div className="absolute inset-[-20px] rounded-full bg-gradient-to-r from-brand-500 via-accent-pink to-accent-cyan opacity-20 blur-2xl animate-spin-slow" />
          {/* Spinner */}
          <div className="relative h-20 w-20 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand-500" />
          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-pink text-white animate-float">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
          </div>
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-xl font-bold text-text-primary">Analyzing design...</h3>
          <p className="text-sm text-text-secondary">
            Extracting colors, layout, typography & art direction
          </p>
        </div>

        {/* Animated dots */}
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-3 w-3 animate-pulse-soft rounded-full"
              style={{
                animationDelay: `${i * 200}ms`,
                background: `linear-gradient(135deg, ${
                  ['var(--color-brand-500)', 'var(--color-accent-pink)', 'var(--color-accent-cyan)', 'var(--color-accent-lime)', 'var(--color-brand-400)'][i]
                }, ${
                  ['var(--color-accent-pink)', 'var(--color-accent-cyan)', 'var(--color-accent-lime)', 'var(--color-brand-400)', 'var(--color-accent-pink)'][i]
                })`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!generatedMarkdown) return null;

  return (
    <div className="animate-bounce-in w-full max-w-4xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-green/20 to-accent-lime/10">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent-green">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-primary">DESIGN.md</h2>
            <p className="text-xs text-text-tertiary">Ready to use</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="group flex h-9 items-center gap-2 rounded-xl border border-border px-3.5 text-sm font-medium text-text-secondary transition-all hover:border-accent-cyan/40 hover:bg-accent-cyan/5 hover:text-accent-cyan active:scale-95"
          >
            {copied ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent-green">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span className="text-accent-green">Copied!</span>
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copy
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="group flex h-9 items-center gap-2 rounded-xl border border-border px-3.5 text-sm font-medium text-text-secondary transition-all hover:border-accent-lime/40 hover:bg-accent-lime/5 hover:text-accent-lime active:scale-95"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download
          </button>
          <button
            onClick={handleSave}
            className="group flex h-9 items-center gap-2 rounded-xl border border-brand-400/40 bg-gradient-to-r from-brand-50 to-accent-pink/5 px-3.5 text-sm font-semibold text-brand-600 transition-all hover:shadow-md hover:shadow-brand-500/10 active:scale-95 dark:from-brand-500/10 dark:to-accent-pink/5 dark:text-brand-300"
          >
            {saved ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent-green">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span className="text-accent-green">Saved!</span>
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
                Save
              </>
            )}
          </button>
        </div>
      </div>

      {/* Output */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated shadow-2xl shadow-brand-500/5">
        <div className="flex items-center gap-3 border-b border-border bg-gradient-to-r from-surface-muted to-surface px-4 py-3">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-accent-red/70" />
            <div className="h-3 w-3 rounded-full bg-accent-orange/70" />
            <div className="h-3 w-3 rounded-full bg-accent-green/70" />
          </div>
          <span className="text-xs font-semibold text-text-tertiary">DESIGN.md</span>
          <div className="ml-auto h-4 w-24 rounded-full bg-gradient-to-r from-brand-100 to-accent-pink/20" />
        </div>
        <div className="markdown-output max-h-[70vh] overflow-y-auto p-6">
          <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-text-primary">
            {generatedMarkdown}
          </pre>
        </div>
      </div>

      {/* Bottom actions */}
      <div className="flex items-center justify-center">
        <button
          onClick={resetWorkflow}
          className="group flex items-center gap-2 rounded-2xl border border-border px-6 py-3 text-sm font-semibold text-text-secondary transition-all hover:border-brand-300/50 hover:bg-brand-50 hover:text-brand-500 active:scale-95"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-rotate-45">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Extract Another
        </button>
      </div>
    </div>
  );
}
