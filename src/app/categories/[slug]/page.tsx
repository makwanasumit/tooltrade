import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  CATEGORIES,
  getCategoryBySlug,
  getToolsByCategory,
} from "@/lib/tools/registry";
import { GUIDES } from "@/lib/content/guides";
import { Breadcrumbs } from "@/components/tools/seo/Breadcrumbs";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo/schema";
import { SITE_NAME, createPageMetadata } from "@/lib/seo/site";
import { AccuracyBadge } from "@/components/tools/badges/AccuracyBadge";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: false },
    };
  }
  const tools = getToolsByCategory(cat.slug);
  return createPageMetadata({
    title: `${cat.name} — Browser-Local Utilities | ${SITE_NAME}`,
    description: cat.description,
    path: `/categories/${cat.slug}`,
    keywords: [
      cat.name.toLowerCase(),
      ...tools.flatMap((t) => t.keywords).slice(0, 8),
      "browser local tools",
    ],
    hasCustomOgImage: true,
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const tools = getToolsByCategory(cat.slug);
  const relatedGuides = GUIDES.filter((g) => cat.guideSlugs.includes(g.slug));
  const categoryPath = `/categories/${cat.slug}`;

  const breadcrumbLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "All Tools", path: "/tools" },
    { name: cat.name, path: categoryPath },
  ]);
  const collectionLd = buildCollectionPageSchema({
    path: categoryPath,
    name: `${cat.name} — ${SITE_NAME}`,
    description: cat.description,
    items: tools.map((t) => ({
      name: t.name,
      path: `/tools/${t.slug}`,
      description: t.shortDescription,
    })),
  });

  return (
    <div className="padding-global pt-[calc(var(--nav-height)+2rem)] pb-24">
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={collectionLd} />
      <div className="container-editorial space-y-12">
        <div>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Tools", href: "/tools" },
              { label: cat.name },
            ]}
          />

          <div className={`mt-6 p-8 sm:p-14 text-center flex flex-col items-center ${cat.themeVariant}`}>
            <p className="eyebrow-m mb-4">
              {tools.length} local {tools.length === 1 ? "tool" : "tools"} in this family
            </p>
            <h1 className="heading-xl">{cat.name}</h1>
            <p className="mt-5 text-[0.95rem] sm:text-base max-w-xl opacity-90 leading-relaxed">
              {cat.description}
            </p>
          </div>
        </div>

        {/* Tools in Category */}
        <section aria-label={`${cat.name} tools`} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.slug}`}
              data-cursor-marquee-text="Open tool →"
              className="tool-next !p-6 no-underline text-[var(--theme-text)] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <AccuracyBadge kind={tool.accuracy} asStatic />
                  <span className="text-xs font-mono text-[var(--theme-text-muted)]">
                    {tool.supportedFormats.slice(0, 3).join(" • ")}
                  </span>
                </div>
                <h2 className="text-xl font-bold">{tool.name}</h2>
                <p className="mt-2 text-sm text-[var(--theme-text-muted)] leading-relaxed">
                  {tool.shortDescription}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--swatch-accent)]">
                Launch {tool.name} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </section>

        {/* Selection Guidance */}
        <section className="rounded-none border border-[var(--theme-border)] bg-[var(--theme-surface)] p-6 sm:p-8 space-y-2">
          <h2 className="text-lg font-bold">How to Choose the Right Tool</h2>
          <p className="text-sm sm:text-base text-[var(--theme-text-muted)] leading-relaxed">
            {cat.guidance}
          </p>
        </section>

        {/* Relevant Guides */}
        {relatedGuides.length > 0 && (
          <section aria-label="Relevant guides" className="space-y-4">
            <h2 className="text-lg font-bold">Related Guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedGuides.map((g) => (
                <Link
                  key={g.slug}
                  href={`/guides/${g.slug}`}
                  className="rounded-none p-5 bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:border-[var(--swatch-accent)] no-underline text-[var(--theme-text)]"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--swatch-accent)]">
                    {g.categoryLabel}
                  </p>
                  <h3 className="text-base font-bold mt-1">{g.title}</h3>
                  <p className="text-xs text-[var(--theme-text-muted)] mt-1">{g.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
