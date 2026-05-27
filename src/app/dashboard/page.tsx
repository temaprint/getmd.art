"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Extraction {
  id: string;
  url: string;
  title: string | null;
  favicon: string | null;
  createdAt: string;
}

export default function DashboardPage() {
  const [extractions, setExtractions] = useState<Extraction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/extractions")
      .then((r) => r.json())
      .then((data) => {
        setExtractions(data.extractions || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Your design extractions, saved in the cloud
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/"
          className="group flex items-center gap-4 rounded-2xl border border-border-subtle bg-surface-elevated p-5 transition-all hover:border-brand-500/30 hover:shadow-lg hover:shadow-brand-500/5"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-pink text-white shadow-md">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-text-primary group-hover:text-brand-500">
              New Extraction
            </p>
            <p className="text-xs text-text-tertiary">
              Analyze any website&apos;s design system
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/extractions"
          className="group flex items-center gap-4 rounded-2xl border border-border-subtle bg-surface-elevated p-5 transition-all hover:border-accent-cyan/30 hover:shadow-lg hover:shadow-accent-cyan/5"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-cyan to-accent-blue text-white shadow-md">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-text-primary group-hover:text-accent-cyan">
              All Extractions
            </p>
            <p className="text-xs text-text-tertiary">
              {extractions.length} saved
            </p>
          </div>
        </Link>
      </div>

      {/* Recent extractions */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">Recent</h2>
          {extractions.length > 5 && (
            <Link
              href="/dashboard/extractions"
              className="text-sm text-brand-500 hover:underline"
            >
              View all
            </Link>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl bg-surface-muted"
              />
            ))}
          </div>
        ) : extractions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-text-tertiary">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <p className="text-sm text-text-secondary">No extractions yet</p>
            <Link
              href="/"
              className="mt-3 inline-block text-sm font-medium text-brand-500 hover:underline"
            >
              Try your first extraction
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {extractions.slice(0, 5).map((ext) => (
              <Link
                key={ext.id}
                href={`/dashboard/extractions#${ext.id}`}
                className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface-elevated p-4 transition-all hover:border-brand-500/20 hover:shadow-sm"
              >
                {ext.favicon ? (
                  <img
                    src={ext.favicon}
                    alt=""
                    className="h-8 w-8 rounded-lg"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-muted text-xs font-bold text-text-tertiary">
                    {new URL(ext.url).hostname[0].toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-text-primary">
                    {ext.title || new URL(ext.url).hostname}
                  </p>
                  <p className="truncate text-xs text-text-tertiary">
                    {new URL(ext.url).hostname}
                  </p>
                </div>
                <time className="shrink-0 text-xs text-text-tertiary">
                  {new Date(ext.createdAt).toLocaleDateString()}
                </time>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
