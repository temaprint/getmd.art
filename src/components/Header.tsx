'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import Link from 'next/link';

interface UserData {
  id: string;
  username: string | null;
  firstName: string | null;
  photoUrl: string | null;
}

export default function Header() {
  const { library, resetWorkflow, currentStep, theme, setTheme } = useAppStore();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    setMounted(true);
    fetch('/api/me')
      .then(r => r.json())
      .then(data => { if (data.user) setUser(data.user); })
      .catch(() => {});
  }, []);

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
          {/* Logo */}
          <div className="relative transition-transform group-hover:rotate-12">
            <img src="/getmd.svg" alt="getmd.art" className="relative h-10 w-10 drop-shadow-lg" />
            <div className="absolute inset-0 opacity-0 blur-md transition-opacity group-hover:opacity-40">
              <img src="/getmd.svg" alt="" className="h-10 w-10" />
            </div>
          </div>

          <div className="flex flex-col items-start">
            <span className="text-base font-bold tracking-tight text-text-primary">
              GetMD<span className="gradient-text-brand">.Art</span>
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

          {/* Auth / Dashboard */}
          {mounted && (
            user ? (
              <Link
                href="/dashboard"
                className="group flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-text-secondary transition-all hover:bg-brand-500/10 hover:text-brand-500 active:scale-95"
              >
                <div className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-brand-500/10">
                  {user.photoUrl ? (
                    <img src={user.photoUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
                  ) : (
                    <span className="text-[10px] font-bold text-brand-500">
                      {(user.firstName || user.username || '?')[0].toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="flex h-9 items-center gap-2 rounded-xl bg-brand-500/10 px-3 text-sm font-semibold text-brand-500 transition-all hover:bg-brand-500/20 active:scale-95"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
                <span className="hidden sm:inline">Sign in</span>
              </Link>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
