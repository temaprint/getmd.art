"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface GalleryItem {
  slug: string;
  title: string | null;
  favicon: string | null;
  url: string;
  views: number;
  createdAt: string;
  user: { username: string | null; firstName: string | null } | null;
}

export default function PublicGallery({ limit = 12 }: { limit?: number }) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/gallery?limit=${limit}`)
      .then((r) => r.json())
      .then((data) => setItems(data.extractions || []))
      .finally(() => setLoading(false));
  }, [limit]);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-surface-muted" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-10 text-center">
        <p className="text-sm text-text-secondary">
          No public designs yet. Be the first to extract and share!
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Link
          key={item.slug}
          href={`/design/${item.slug}`}
          className="group rounded-2xl border border-border-subtle bg-surface-elevated p-5 transition-all hover:border-brand-500/30 hover:shadow-lg hover:shadow-brand-500/5"
        >
          <div className="flex items-start gap-3">
            {item.favicon ? (
              <img
                src={item.favicon}
                alt=""
                className="mt-0.5 h-8 w-8 shrink-0 rounded-lg"
              />
            ) : (
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-xs font-bold text-brand-500">
                {new URL(item.url).hostname[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-text-primary group-hover:text-brand-500 transition-colors">
                {item.title || new URL(item.url).hostname}
              </p>
              <p className="truncate text-xs text-text-tertiary">
                {new URL(item.url).hostname}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 text-xs text-text-tertiary">
            {item.user && (
              <span>
                by {item.user.firstName || item.user.username || "Anonymous"}
              </span>
            )}
            <span>{item.views} views</span>
            <time>
              {new Date(item.createdAt).toLocaleDateString()}
            </time>
          </div>
        </Link>
      ))}
    </div>
  );
}
