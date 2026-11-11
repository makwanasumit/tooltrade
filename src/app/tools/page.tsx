import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolDirectoryClient } from "@/components/tools/ToolDirectoryClient";
import { Breadcrumbs } from "@/components/tools/seo/Breadcrumbs";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo/schema";
import { SITE_NAME, createPageMetadata } from "@/lib/seo/site";
import { CATEGORIES, TOOLS_REGISTRY } from "@/lib/tools/registry";

export const metadata: Metadata = createPageMetadata({
  title: `All Online Tools | ${SITE_NAME}`,
  description:
    "Browse all published browser-local tools across images, PDFs, text, JSON, QR codes, date math, and AI Prep — free, fast, and zero uploads.",
  path: "/tools",
  keywords: [
    "all browser tools",
    "local online utilities",
    "ai prep tools",
    "pdf and image tools",
    "developer json utilities",
  ],
});

export default function ToolsDirectoryPage() {
  const publishedTools = TOOLS_REGISTRY.filter((t) => t.status === "published");
  const breadcrumbLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "All Tools", path: "/tools" },
  ]);
  const collectionLd = buildCollectionPageSchema({
    path: "/tools",
    name: `All Online Tools — ${SITE_NAME}`,
    description:
      "Directory of all published client-side browser utilities across images, PDFs, text, JSON, QR codes, dates, and AI preparation.",
    items: publishedTools.map((t) => ({
      name: t.name,
      path: `/tools/${t.slug}`,
      description: t.shortDescription,
    })),
  });

  return (
    <div className="padding-global pt-[calc(var(--nav-height)+2rem)] pb-24">
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={collectionLd} />
      <div className="container-editorial">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "All Tools" }]} />
        <div className="mt-6 mb-10 text-center flex flex-col items-center">
          <p className="eyebrow-m mb-4">The directory</p>
          <h1 className="heading-xl text-[var(--theme-heading)]">All <span className="heading-alt">tools</span></h1>
          <p className="mt-5 max-w-xl text-[0.95rem] text-[var(--theme-text-muted)]">
            Filter by file format, task, or category. Every utility below runs locally in your
            browser without accounts.
          </p>
          <nav aria-label="Browse by category" className="mt-6 flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="px-3 py-1.5 text-xs font-semibold border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:border-[var(--swatch-accent)] no-underline text-[var(--theme-text)] transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>

        <ToolDirectoryClient />
      </div>
    </div>
  );
}
