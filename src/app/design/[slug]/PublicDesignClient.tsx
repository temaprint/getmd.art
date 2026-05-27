"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

export default function PublicDesignClient({
  markdown,
  previewHtml,
}: {
  markdown: string;
  previewHtml: string | null;
}) {
  const searchParams = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(
    previewHtml ? searchParams.get("preview") === "1" || !searchParams.has("preview") && !!previewHtml : false
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "DESIGN.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Actions */}
      <div className="mb-6 flex flex-wrap gap-2">
        {previewHtml && (
          <div className="flex rounded-xl border border-border-subtle bg-surface-elevated p-0.5">
            <button
              onClick={() => setShowPreview(true)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                showPreview
                  ? "bg-brand-500 text-white"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setShowPreview(false)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                !showPreview
                  ? "bg-brand-500 text-white"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Markdown
            </button>
          </div>
        )}
        <div className="flex-1" />
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-brand-600 active:scale-95"
        >
          {copied ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy
            </>
          )}
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-2 text-sm font-medium text-text-secondary transition-all hover:bg-surface-muted active:scale-95"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download
        </button>
      </div>

      {/* Content */}
      {showPreview && previewHtml ? (
        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-border-subtle bg-surface-elevated px-4 py-2">
            <div className="flex gap-1.5">
              <div className="h-3 w-3 rounded-full bg-accent-red/60" />
              <div className="h-3 w-3 rounded-full bg-yellow-400/60" />
              <div className="h-3 w-3 rounded-full bg-accent-green/60" />
            </div>
            <div className="flex-1 text-center text-[11px] text-text-tertiary">
              Design Preview
            </div>
          </div>
          <iframe
            srcDoc={previewHtml}
            title="Design Preview"
            className="h-[600px] w-full border-0"
            sandbox="allow-same-origin"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-6 sm:p-8">
          <pre className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text-secondary font-mono">
            {markdown}
          </pre>
        </div>
      )}
    </>
  );
}
