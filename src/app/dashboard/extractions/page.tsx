"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";

interface Extraction {
  id: string;
  url: string;
  title: string | null;
  favicon: string | null;
  slug: string | null;
  visibility: string;
  views: number;
  createdAt: string;
  hasPreview?: boolean;
}

const STYLES = [
  {
    id: "precise",
    label: "Precise Engineer",
    desc: "Exact values, clean structure, developer-ready",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    id: "rocknroll",
    label: "Rock & Roll",
    desc: "Raw energy, attitude, bold personality",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    id: "indiehacker",
    label: "Indie Hacker",
    desc: "Ship fast, practical, conversion-focused",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20V10" />
        <path d="M18 20V4" />
        <path d="M6 20v-4" />
      </svg>
    ),
  },
  {
    id: "storytelling",
    label: "Storyteller",
    desc: "Visual narrative, emotional arc, scene-setting",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
];

const MIX_STYLES = [
  {
    id: "fusion",
    label: "Fusion",
    desc: "Best of each — cherry-pick strongest elements",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    ),
  },
  {
    id: "moodboard",
    label: "Moodboard",
    desc: "Collective vibe — capture the shared feeling",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    ),
  },
  {
    id: "dna",
    label: "DNA Remix",
    desc: "Extract design genes, evolve a hybrid",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 15c6.667-6 13.333 0 20-6" />
        <path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993" />
        <path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993" />
        <path d="M17 6l-2.5-2.5" />
        <path d="M14 8l-1-1" />
        <path d="M7 18l2.5 2.5" />
        <path d="M3.5 14.5l.5.5" />
        <path d="M20 9l.5.5" />
        <path d="M6.5 12.5l1 1" />
        <path d="M16.5 10.5l1 1" />
        <path d="M10 16l1.5 1.5" />
      </svg>
    ),
  },
];

export default function ExtractionsPage() {
  const [extractions, setExtractions] = useState<Extraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [markdown, setMarkdown] = useState<Record<string, string>>({});
  const [toggling, setToggling] = useState<string | null>(null);
  const [enhancing, setEnhancing] = useState<string | null>(null);
  const [generatingPreview, setGeneratingPreview] = useState<string | null>(null);

  // Enhance modal state
  const [enhanceModalFor, setEnhanceModalFor] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState("precise");
  const [customPrompt, setCustomPrompt] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);

  // Mix mode state
  const [mixMode, setMixMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [mixModalOpen, setMixModalOpen] = useState(false);
  const [mixStyle, setMixStyle] = useState("fusion");
  const [mixPrompt, setMixPrompt] = useState("");
  const [mixing, setMixing] = useState(false);
  const mixModalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/extractions")
      .then((r) => r.json())
      .then((data) => setExtractions(data.extractions || []))
      .finally(() => setLoading(false));
  }, []);

  // Close modals on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (enhanceModalFor && modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setEnhanceModalFor(null);
      }
      if (mixModalOpen && mixModalRef.current && !mixModalRef.current.contains(e.target as Node)) {
        setMixModalOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [enhanceModalFor, mixModalOpen]);

  const filtered = extractions.filter(
    (e) =>
      e.url.toLowerCase().includes(search.toLowerCase()) ||
      (e.title || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleExpand = async (id: string) => {
    if (mixMode) return;
    if (expanded === id) {
      setExpanded(null);
      return;
    }
    setExpanded(id);

    if (!markdown[id]) {
      const res = await fetch(`/api/extractions/${id}`);
      const data = await res.json();
      if (data.extraction?.markdown) {
        setMarkdown((prev) => ({ ...prev, [id]: data.extraction.markdown }));
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this extraction?")) return;
    await fetch(`/api/extractions/${id}`, { method: "DELETE" });
    setExtractions((prev) => prev.filter((e) => e.id !== id));
    setSelectedIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openEnhanceModal = (id: string) => {
    setSelectedStyle("precise");
    setCustomPrompt("");
    setEnhanceModalFor(id);
  };

  const handleEnhance = async () => {
    if (!enhanceModalFor) return;
    const id = enhanceModalFor;
    setEnhanceModalFor(null);
    setEnhancing(id);
    try {
      const res = await fetch(`/api/extractions/${id}/enhance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ style: selectedStyle, prompt: customPrompt || undefined }),
      });
      const data = await res.json();
      if (data.markdown) {
        setMarkdown((prev) => ({ ...prev, [id]: data.markdown }));
      } else {
        alert(data.error || "Enhancement failed");
      }
    } catch {
      alert("Enhancement failed — check your connection");
    } finally {
      setEnhancing(null);
    }
  };

  const handleGeneratePreview = async (id: string) => {
    setGeneratingPreview(id);
    try {
      const res = await fetch(`/api/extractions/${id}/preview`, { method: "POST" });
      const data = await res.json();
      if (data.previewHtml) {
        setExtractions((prev) =>
          prev.map((e) => (e.id === id ? { ...e, hasPreview: true } : e))
        );
      } else {
        alert(data.error || "Preview generation failed");
      }
    } catch {
      alert("Preview generation failed — check your connection");
    } finally {
      setGeneratingPreview(null);
    }
  };

  const handleMix = async () => {
    if (selectedIds.size < 2) return;
    setMixModalOpen(false);
    setMixing(true);
    try {
      const res = await fetch("/api/extractions/mix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ids: Array.from(selectedIds),
          style: mixStyle,
          prompt: mixPrompt || undefined,
        }),
      });
      const data = await res.json();
      if (data.extraction) {
        setExtractions((prev) => [
          {
            id: data.extraction.id,
            url: "",
            title: data.extraction.title,
            favicon: null,
            slug: data.extraction.slug,
            visibility: "private",
            views: 0,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        if (data.markdown) {
          setMarkdown((prev) => ({ ...prev, [data.extraction.id]: data.markdown }));
          setExpanded(data.extraction.id);
        }
        setMixMode(false);
        setSelectedIds(new Set());
      } else {
        alert(data.error || "Mix failed");
      }
    } catch {
      alert("Mix failed — check your connection");
    } finally {
      setMixing(false);
    }
  };

  const toggleVisibility = async (id: string) => {
    const ext = extractions.find((e) => e.id === id);
    if (!ext) return;

    const newVisibility = ext.visibility === "public" ? "private" : "public";
    setToggling(id);

    try {
      const res = await fetch(`/api/extractions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility: newVisibility }),
      });
      const data = await res.json();
      if (data.extraction) {
        setExtractions((prev) =>
          prev.map((e) =>
            e.id === id
              ? { ...e, visibility: data.extraction.visibility, slug: data.extraction.slug }
              : e
          )
        );
      }
    } finally {
      setToggling(null);
    }
  };

  const enterMixMode = () => {
    setMixMode(true);
    setSelectedIds(new Set());
    setExpanded(null);
  };

  const exitMixMode = () => {
    setMixMode(false);
    setSelectedIds(new Set());
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Extractions</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {extractions.length} saved extractions
          </p>
        </div>

        {/* Mix mode toggle */}
        {extractions.length >= 2 && !mixMode && (
          <button
            onClick={enterMixMode}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-pink/10 to-accent-cyan/10 px-4 py-2 text-sm font-semibold text-accent-pink transition-all hover:from-accent-pink/20 hover:to-accent-cyan/20 active:scale-95"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
              <path d="M2 12h20" />
            </svg>
            Mix
          </button>
        )}
      </div>

      {/* Mix mode bar */}
      {mixMode && (
        <div className="flex items-center gap-3 rounded-xl border border-accent-pink/20 bg-accent-pink/5 px-4 py-3">
          <div className="flex-1">
            <p className="text-sm font-medium text-text-primary">
              Select 2+ extractions to mix
            </p>
            <p className="text-xs text-text-tertiary">
              {selectedIds.size} selected
            </p>
          </div>
          <button
            onClick={exitMixMode}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-muted"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setMixStyle("fusion");
              setMixPrompt("");
              setMixModalOpen(true);
            }}
            disabled={selectedIds.size < 2 || mixing}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all active:scale-95 ${
              selectedIds.size >= 2 && !mixing
                ? "bg-gradient-to-r from-accent-pink to-accent-cyan hover:opacity-90"
                : "bg-surface-muted text-text-tertiary cursor-not-allowed"
            }`}
          >
            {mixing ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Mixing...
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
                Mix {selectedIds.size}
              </>
            )}
          </button>
        </div>
      )}

      {/* Search */}
      {extractions.length > 0 && (
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search extractions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border-subtle bg-surface-elevated py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-surface-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="text-sm text-text-secondary">
            {extractions.length === 0
              ? "No extractions yet. Try one from the main page!"
              : "No results found"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((ext) => (
            <div
              key={ext.id}
              id={ext.id}
              className={`rounded-xl border transition-all ${
                mixMode && selectedIds.has(ext.id)
                  ? "border-accent-pink bg-accent-pink/5"
                  : "border-border-subtle bg-surface-elevated hover:border-brand-500/20"
              }`}
            >
              {/* Row */}
              <div className="flex items-center gap-3 p-4">
                {/* Mix checkbox */}
                {mixMode && (
                  <button
                    onClick={() => toggleSelect(ext.id)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                      selectedIds.has(ext.id)
                        ? "border-accent-pink bg-accent-pink text-white"
                        : "border-border hover:border-accent-pink/50"
                    }`}
                  >
                    {selectedIds.has(ext.id) && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                )}

                {ext.favicon ? (
                  <img src={ext.favicon} alt="" className="h-8 w-8 rounded-lg" />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-muted text-xs font-bold text-text-tertiary">
                    {ext.url ? new URL(ext.url).hostname[0].toUpperCase() : "M"}
                  </div>
                )}
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => mixMode ? toggleSelect(ext.id) : handleExpand(ext.id)}
                >
                  <p className="truncate text-sm font-medium text-text-primary">
                    {ext.title || (ext.url ? new URL(ext.url).hostname : "Mixed")}
                  </p>
                  <p className="truncate text-xs text-text-tertiary">
                    {ext.url ? new URL(ext.url).hostname : "Design mix"} &middot;{" "}
                    {new Date(ext.createdAt).toLocaleDateString()}
                    {ext.visibility === "public" && (
                      <> &middot; {ext.views} views</>
                    )}
                  </p>
                </div>

                {/* Visibility toggle */}
                {!mixMode && (
                  <button
                    onClick={() => toggleVisibility(ext.id)}
                    disabled={toggling === ext.id}
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                      ext.visibility === "public"
                        ? "bg-accent-green/10 text-accent-green hover:bg-accent-green/20"
                        : "bg-surface-muted text-text-tertiary hover:text-text-secondary"
                    } ${toggling === ext.id ? "opacity-50" : ""}`}
                  >
                    {ext.visibility === "public" ? (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="2" y1="12" x2="22" y2="12" />
                          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                        </svg>
                        Public
                      </>
                    ) : (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Private
                      </>
                    )}
                  </button>
                )}

                {/* Public link */}
                {ext.slug && !mixMode && (
                  <Link
                    href={`/design/${ext.slug}`}
                    target="_blank"
                    className="shrink-0 rounded-lg bg-brand-500/10 px-2.5 py-1.5 text-xs font-medium text-brand-500 transition-all hover:bg-brand-500/20"
                  >
                    View
                  </Link>
                )}

                {/* Expand */}
                {!mixMode && (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`shrink-0 cursor-pointer text-text-tertiary transition-transform ${
                      expanded === ext.id ? "rotate-180" : ""
                    }`}
                    onClick={() => handleExpand(ext.id)}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                )}
              </div>

              {/* Expanded */}
              {expanded === ext.id && !mixMode && (
                <div className="border-t border-border-subtle p-4">
                  {markdown[ext.id] ? (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCopy(markdown[ext.id])}
                          className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600"
                        >
                          Copy Markdown
                        </button>
                        <button
                          onClick={() => openEnhanceModal(ext.id)}
                          disabled={enhancing === ext.id}
                          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                            enhancing === ext.id
                              ? "bg-accent-cyan/10 text-accent-cyan animate-pulse"
                              : "bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/20"
                          }`}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                          </svg>
                          {enhancing === ext.id ? "Enhancing..." : "Enhance with AI"}
                        </button>
                        <button
                          onClick={() => handleGeneratePreview(ext.id)}
                          disabled={generatingPreview === ext.id}
                          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                            generatingPreview === ext.id
                              ? "bg-accent-pink/10 text-accent-pink animate-pulse"
                              : "bg-accent-pink/10 text-accent-pink hover:bg-accent-pink/20"
                          }`}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                            <line x1="8" y1="21" x2="16" y2="21" />
                            <line x1="12" y1="17" x2="12" y2="21" />
                          </svg>
                          {generatingPreview === ext.id ? "Generating..." : "Preview"}
                        </button>
                        {ext.hasPreview && ext.slug && (
                          <Link
                            href={`/design/${ext.slug}?preview=1`}
                            target="_blank"
                            className="flex items-center gap-1.5 rounded-lg bg-accent-green/10 px-3 py-1.5 text-xs font-medium text-accent-green transition-all hover:bg-accent-green/20"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" />
                              <polygon points="10 8 16 12 10 16 10 8" />
                            </svg>
                            Live
                          </Link>
                        )}
                        <button
                          onClick={() => handleDelete(ext.id)}
                          className="rounded-lg bg-accent-red/10 px-3 py-1.5 text-xs font-medium text-accent-red hover:bg-accent-red/20"
                        >
                          Delete
                        </button>
                      </div>
                      <pre className="max-h-96 overflow-auto rounded-lg bg-surface-muted p-4 text-xs text-text-secondary">
                        {markdown[ext.id]}
                      </pre>
                    </div>
                  ) : (
                    <div className="h-24 animate-pulse rounded-lg bg-surface-muted" />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Enhance Modal */}
      {enhanceModalFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div ref={modalRef} className="mx-4 w-full max-w-lg rounded-2xl border border-border-subtle bg-surface-elevated p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-text-primary">Enhance with AI</h2>
            <p className="mt-1 text-sm text-text-secondary">Choose a style and optionally add your own instructions</p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStyle(s.id)}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                    selectedStyle === s.id
                      ? "border-brand-500 bg-brand-500/10"
                      : "border-border-subtle hover:border-brand-500/30"
                  }`}
                >
                  <div className={`shrink-0 ${selectedStyle === s.id ? "text-brand-500" : "text-text-tertiary"}`}>
                    {s.icon}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${selectedStyle === s.id ? "text-brand-500" : "text-text-primary"}`}>
                      {s.label}
                    </p>
                    <p className="text-[11px] text-text-tertiary leading-tight mt-0.5">{s.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label className="text-xs font-medium text-text-secondary">Custom instructions (optional)</label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. Focus on typography and colors, add mobile breakpoints..."
                rows={3}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-muted px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setEnhanceModalFor(null)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-muted"
              >
                Cancel
              </button>
              <button
                onClick={handleEnhance}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-500 to-accent-cyan px-5 py-2 text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                Enhance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mix Modal */}
      {mixModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div ref={mixModalRef} className="mx-4 w-full max-w-lg rounded-2xl border border-accent-pink/20 bg-surface-elevated p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-text-primary">Mix Extractions</h2>
            <p className="mt-1 text-sm text-text-secondary">Blend {selectedIds.size} design systems into one</p>

            {/* Selected sources preview */}
            <div className="mt-3 flex flex-wrap gap-2">
              {extractions
                .filter((e) => selectedIds.has(e.id))
                .map((ext) => (
                  <span
                    key={ext.id}
                    className="flex items-center gap-1.5 rounded-full bg-accent-pink/10 px-2.5 py-1 text-xs font-medium text-accent-pink"
                  >
                    {ext.favicon && <img src={ext.favicon} alt="" className="h-3.5 w-3.5 rounded" />}
                    {ext.title || (ext.url ? new URL(ext.url).hostname : "Mix")}
                  </span>
                ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {MIX_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setMixStyle(s.id)}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-all ${
                    mixStyle === s.id
                      ? "border-accent-pink bg-accent-pink/10"
                      : "border-border-subtle hover:border-accent-pink/30"
                  }`}
                >
                  <div className={mixStyle === s.id ? "text-accent-pink" : "text-text-tertiary"}>
                    {s.icon}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${mixStyle === s.id ? "text-accent-pink" : "text-text-primary"}`}>
                      {s.label}
                    </p>
                    <p className="text-[10px] text-text-tertiary leading-tight mt-0.5">{s.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label className="text-xs font-medium text-text-secondary">What should the mix focus on? (optional)</label>
              <textarea
                value={mixPrompt}
                onChange={(e) => setMixPrompt(e.target.value)}
                placeholder="e.g. Keep it minimal and dark, focus on typography from site 1 + colors from site 2..."
                rows={3}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-muted px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent-pink focus:outline-none focus:ring-2 focus:ring-accent-pink/20 resize-none"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setMixModalOpen(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-muted"
              >
                Cancel
              </button>
              <button
                onClick={handleMix}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-accent-pink to-accent-cyan px-5 py-2 text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
                Mix & Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
