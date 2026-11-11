import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GUIDES } from "@/lib/content/guides";
import { Breadcrumbs } from "@/components/tools/seo/Breadcrumbs";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo/schema";
import { SITE_NAME, createPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = createPageMetadata({
  title: `Guides & Trust Walkthroughs | ${SITE_NAME}`,
  description:
    "Original, practical tutorials on verifying local browser processing, preparing data for LLMs, inspecting hidden PDF text, and date/image workflows.",
  path: "/guides",
  keywords: [
    "verify local browser processing",
    "llm json repair guide",
    "pii redaction guide",
    "hidden pdf text guide",
    "llm token counting guide",
  ],
});

export default function GuidesIndexPage() {
  const breadcrumbLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
  ]);
  const collectionLd = buildCollectionPageSchema({
    path: "/guides",
    name: `Guides & Trust Walkthroughs — ${SITE_NAME}`,
    description:
      "Technical walkthroughs explaining local browser verification, PII masking boundaries, LLM JSON repair, token estimation, and document inspection.",
    items: GUIDES.map((g) => ({
      name: g.title,
      path: `/guides/${g.slug}`,
      description: g.summary,
    })),
  });

  return (
    <div className="padding-global pt-[calc(var(--nav-height)+2rem)] pb-24">
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={collectionLd} />
      <div className="container-editorial">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Guides" }]} />

        <div className="mt-6 mb-14 text-center flex flex-col items-center">
          <p className="eyebrow-m mb-4">Documentation &amp; guides</p>
          <h1 className="heading-xl text-[var(--theme-heading)]">Guides &amp; <span className="heading-alt">walkthroughs</span></h1>
          <p className="mt-5 max-w-xl text-[0.95rem] text-[var(--theme-text-muted)]">
            Clear explanations of how our local utilities work, how to verify zero uploads, and what
            automated detectors can and cannot catch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GUIDES.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="rounded-none p-6 bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:border-[var(--swatch-accent)] no-underline text-[var(--theme-text)] flex flex-col justify-between gap-4 transition-colors"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--swatch-accent)]">
                  {g.categoryLabel} • {g.readingMinutes} min read
                </span>
                <h2 className="text-xl font-bold mt-2 leading-snug">{g.title}</h2>
                <p className="mt-2 text-sm text-[var(--theme-text-muted)] leading-relaxed">
                  {g.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--swatch-accent)]">
                Read guide <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
