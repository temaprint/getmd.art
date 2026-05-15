'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function Header() {
  const { library, resetWorkflow, currentStep, theme, setTheme } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const cycleTheme = () => {
    const next = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
    setTheme(next);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle/50 glass">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <button
          onClick={resetWorkflow}
          className="group flex items-center gap-3 transition-all hover:scale-105 active:scale-95"
        >
          {/* Logo — animated gradient blob */}
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-accent-pink to-accent-cyan text-white shadow-lg shadow-brand-500/30 transition-transform group-hover:rotate-12">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            {/* Glow ring */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-brand-500 via-accent-pink to-accent-cyan opacity-0 blur-md transition-opacity group-hover:opacity-40" />
          </div>

          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-text-primary">
              getmd<span className="gradient-text-brand">.art</span>
            </span>
            <span className="hidden text-[11px] leading-none text-text-tertiary sm:block">
              design &rarr; markdown &bull; with soul
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-1">
          {mounted && (
            <button
              onClick={cycleTheme}
              title={theme === 'system' ? 'System theme' : theme === 'light' ? 'Light theme' : 'Dark theme'}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-text-secondary transition-all hover:bg-surface-muted hover:text-text-primary active:scale-90"
            >
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : theme === 'light' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              )}
            </button>
          )}
          {currentStep > 0 && (
            <button
              onClick={resetWorkflow}
              className="group flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-text-secondary transition-all hover:bg-brand-500/10 hover:text-brand-500 active:scale-95"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-rotate-45">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              New
            </button>
          )}

          <button
            onClick={() => {
              const panel = document.getElementById('library-panel');
              if (panel) panel.classList.toggle('translate-x-full');
            }}
            className="relative flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-text-secondary transition-all hover:bg-accent-pink/10 hover:text-accent-pink active:scale-95"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
            <span className="hidden sm:inline">Library</span>
            {library.length > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-accent-pink to-brand-500 px-1.5 text-[11px] font-bold text-white animate-pop-in">
                {library.length}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
