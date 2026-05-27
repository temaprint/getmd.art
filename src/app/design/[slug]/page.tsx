import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import PublicDesignClient from "./PublicDesignClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getExtraction(slug: string) {
  return prisma.extraction.findFirst({
    where: { slug, visibility: "public" },
    include: {
      user: { select: { username: true, firstName: true } },
    },
  });
}

function extractDescription(markdown: string, hostname: string): string {
  // Try to get first meaningful paragraph from markdown
  const lines = markdown.split("\n").filter((l) => l.trim() && !l.startsWith("#") && !l.startsWith("---") && !l.startsWith("```"));
  const first = lines[0]?.replace(/[*_`[\]]/g, "").trim();
  if (first && first.length > 20) {
    return first.length > 200 ? first.slice(0, 197) + "..." : first;
  }
  return `Complete design system extracted from ${hostname} — colors, typography, layout, components, and art direction as DESIGN.md.`;
}

function extractKeywords(markdown: string): string[] {
  const keywords = new Set<string>();
  const lower = markdown.toLowerCase();
  const patterns: [string, string][] = [
    ["design system", "design system"],
    ["typography", "typography"],
    ["color palette", "colors"],
    ["layout", "layout"],
    ["component", "components"],
    ["animation", "animation"],
    ["responsive", "responsive"],
    ["dark mode", "dark mode"],
    ["spacing", "spacing"],
    ["border", "borders"],
    ["shadow", "shadows"],
    ["gradient", "gradients"],
    ["icon", "icons"],
    ["navigation", "navigation"],
    ["button", "buttons"],
    ["card", "cards"],
    ["form", "forms"],
    ["font", "fonts"],
    ["accessibility", "accessibility"],
  ];
  for (const [pattern, keyword] of patterns) {
    if (lower.includes(pattern)) keywords.add(keyword);
  }
  return Array.from(keywords);
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const extraction = await getExtraction(slug);
  if (!extraction) {
    return { title: "Design Not Found — GetMD.Art" };
  }

  const hostname = new URL(extraction.url).hostname;
  const title = extraction.title || `${hostname} Design System`;
  const description = extraction.description || extractDescription(extraction.markdown, hostname);
  const keywords = extractKeywords(extraction.markdown);
  const url = `https://getmd.art/design/${slug}`;
  const publishedTime = (extraction.publishedAt || extraction.createdAt).toISOString();
  const author = extraction.user.firstName || extraction.user.username || "Anonymous";

  return {
    title: `${title} — DESIGN.md | GetMD.Art`,
    description,
    keywords: [...keywords, "design system", "design tokens", hostname, "DESIGN.md", "getmd.art"],
    authors: [{ name: author, url: "https://getmd.art" }],
    openGraph: {
      title: `${title} — DESIGN.md`,
      description,
      url,
      siteName: "GetMD.Art",
      type: "article",
      publishedTime,
      authors: [author],
      tags: keywords,
      ...(extraction.favicon ? { images: [{ url: extraction.favicon, width: 64, height: 64, alt: `${hostname} favicon` }] } : {}),
    },
    twitter: {
      card: "summary",
      title: `${title} — DESIGN.md`,
      description,
      ...(extraction.favicon ? { images: extraction.favicon } : {}),
    },
    alternates: {
      canonical: url,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
    },
  };
}

export default async function PublicDesignPage({ params }: PageProps) {
  const { slug } = await params;
  const extraction = await getExtraction(slug);

  if (!extraction) {
    notFound();
  }

  // Increment views (fire and forget)
  prisma.extraction
    .update({ where: { id: extraction.id }, data: { views: { increment: 1 } } })
    .catch(() => {});

  const hostname = new URL(extraction.url).hostname;
  const author = extraction.user.firstName || extraction.user.username || "Anonymous";
  const formattedDate = extraction.publishedAt
    ? extraction.publishedAt.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : extraction.createdAt.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

  const description = extraction.description || extractDescription(extraction.markdown, hostname);
  const keywords = extractKeywords(extraction.markdown);
  const url = `https://getmd.art/design/${slug}`;
  const publishedTime = (extraction.publishedAt || extraction.createdAt).toISOString();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: extraction.title || hostname,
    description,
    url,
    datePublished: publishedTime,
    author: {
      "@type": "Person",
      name: author,
    },
    publisher: {
      "@type": "Organization",
      name: "GetMD.Art",
      url: "https://getmd.art",
      logo: {
        "@type": "ImageObject",
        url: "https://getmd.art/getmd.svg",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    keywords: keywords.join(", "),
    about: {
      "@type": "CreativeWork",
      name: `${hostname} Design System`,
      url: extraction.url,
    },
  };

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="border-b border-border-subtle bg-surface-elevated/50">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Link href="/" className="group flex items-center gap-3">
            <img src="/getmd.svg" alt="GetMD.Art" className="h-9 w-9 transition-transform group-hover:rotate-12 drop-shadow-lg" />
            <span className="text-base font-bold tracking-tight text-text-primary">
              GetMD<span className="gradient-text-brand">.Art</span>
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-xl px-4 py-2 text-sm font-medium text-text-secondary transition-all hover:bg-brand-500/10 hover:text-brand-500"
          >
            Try it yourself
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-4xl px-6 py-10">
        {/* Title block */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            {extraction.favicon ? (
              <img src={extraction.favicon} alt={`${hostname} favicon`} className="h-8 w-8 rounded-lg" />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-sm font-bold text-brand-500">
                {hostname[0].toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-text-primary">
                {extraction.title || hostname}
              </h1>
              <div className="flex items-center gap-2 text-sm text-text-tertiary">
                <a
                  href={extraction.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-500 transition-colors"
                >
                  {hostname}
                </a>
                <span>&middot;</span>
                <span>{extraction.views} views</span>
                <span>&middot;</span>
                <time dateTime={publishedTime}>{formattedDate}</time>
              </div>
            </div>
          </div>
          <p className="text-sm text-text-secondary">{description}</p>
          <p className="mt-2 text-xs text-text-tertiary">
            Extracted by {author}
          </p>
          {keywords.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {keywords.slice(0, 8).map((kw) => (
                <span key={kw} className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-text-tertiary">
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Markdown */}
        <Suspense>
          <PublicDesignClient markdown={extraction.markdown} previewHtml={extraction.previewHtml} />
        </Suspense>
      </main>
    </div>
  );
}
