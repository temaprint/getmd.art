'use client';

import { useState, useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function LibraryPanel() {
  const { library, removeFromLibrary, toggleFavorite } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const filteredItems = useMemo(() => {
    let items = library;
    if (showFavoritesOnly) {
      items = items.filter((item) => item.favorite);
    }
    if (searchQuery.trim()) {
      const lower = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(lower) ||
          item.url.toLowerCase().includes(lower) ||
          item.tags.some((tag) => tag.toLowerCase().includes(lower))
      );
    }
    return items;
  }, [library, searchQuery, showFavoritesOnly]);

  const selectedMarkdown = useMemo(() => {
    if (!selectedItem) return null;
    return library.find((item) => item.id === selectedItem)?.markdown ?? null;
  }, [library, selectedItem]);

  const handleClose = () => {
    const panel = document.getElementById('library-panel');
    if (panel) panel.classList.add('translate-x-full');
    setSelectedItem(null);
  };

  return (
    <div
      id="library-panel"
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg translate-x-full flex-col border-l border-border/50 bg-surface-elevated/95 backdrop-blur-2xl shadow-2xl shadow-brand-500/10 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-accent-pink to-brand-500 text-white">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
          </div>
          <h2 className="text-base font-bold text-text-primary">Library</h2>
        </div>
        <button
          onClick={handleClose}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-text-tertiary transition-all hover:bg-surface-muted hover:text-text-primary hover:rotate-90 active:scale-90"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Search */}
      <div className="space-y-3 border-b border-border px-5 py-3">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2.5 transition-all focus-within:border-brand-400 focus-within:shadow-[0_0_0_3px_rgba(108,79,255,0.1)]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-text-tertiary">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search library..."
            className="flex-1 bg-transparent text-sm font-medium text-text-primary outline-none placeholder:text-text-tertiary"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFavoritesOnly(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              !showFavoritesOnly ? 'bg-brand-500/10 text-brand-500' : 'text-text-tertiary hover:text-text-secondary'
            }`}
          >
            All ({library.length})
          </button>
          <button
            onClick={() => setShowFavoritesOnly(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              showFavoritesOnly ? 'bg-accent-pink/10 text-accent-pink' : 'text-text-tertiary hover:text-text-secondary'
            }`}
          >
            Favorites ({library.filter((i) => i.favorite).length})
          </button>
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
            <div className="relative">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-muted">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-text-tertiary">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
              </div>
              <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-pink text-white text-[10px] font-bold">
                0
              </div>
            </div>
            <p className="text-sm font-medium text-text-tertiary">
              {searchQuery ? 'No results found' : 'Nothing here yet'}
            </p>
            <p className="text-xs text-text-tertiary/60">
              {searchQuery ? 'Try a different search' : 'Extract a site and save it here'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {filteredItems.map((item, index) => (
              <div
                key={item.id}
                className="group animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <button
                  onClick={() => setSelectedItem(selectedItem === item.id ? null : item.id)}
                  className="flex w-full items-start gap-3 px-5 py-4 text-left transition-all hover:bg-brand-500/5"
                >
                  {item.favicon && (
                    <img
                      src={item.favicon}
                      alt=""
                      width={32}
                      height={32}
                      className="mt-0.5 shrink-0 rounded-xl ring-2 ring-border"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text-primary">{item.title}</p>
                    <p className="truncate text-xs text-text-tertiary">{item.url}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-md bg-brand-500/8 px-2 py-0.5 text-[10px] font-medium text-brand-500">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id); }}
                      className="flex h-8 w-8 items-center justify-center rounded-xl transition-all hover:scale-110 active:scale-90"
                      style={{ color: item.favorite ? 'var(--color-accent-pink)' : 'var(--color-text-tertiary)' }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill={item.favorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeFromLibrary(item.id); }}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-text-tertiary opacity-0 transition-all hover:bg-accent-red/10 hover:text-accent-red hover:scale-110 group-hover:opacity-100 active:scale-90"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </button>

                {selectedItem === item.id && selectedMarkdown && (
                  <div className="border-t border-border-subtle bg-gradient-to-br from-surface to-surface-muted px-5 py-4">
                    <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-text-secondary">
                      {selectedMarkdown.slice(0, 2000)}
                      {selectedMarkdown.length > 2000 ? '\n\n... (truncated)' : ''}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
