import React from "react";
import Link from "next/link";
import { ArrowRight, Info, ListChecks, AlertTriangle, HelpCircle, BookOpen } from "lucide-react";
import type { ToolDefinition } from "@/lib/tools/types";
import { getCategoryBySlug, getRelatedTools } from "@/lib/tools/registry";
import { GUIDES } from "@/lib/content/guides";
import { Breadcrumbs } from "@/components/tools/seo/Breadcrumbs";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
  buildToolSchema,
} from "@/lib/seo/schema";
import { VerifiedLocalBadge } from "@/components/tools/badges/VerifiedLocalBadge";
import { AccuracyBadge } from "@/components/tools/badges/AccuracyBadge";
import { AdSlot } from "@/components/tools/ads/AdSlot";
import { ToolFlowProvider, ToolStepper } from "@/components/tools/workspace/ToolFlow";

interface ToolPageShellProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export function ToolPageShell({ tool, children }: ToolPageShellProps) {
  const category = getCategoryBySlug(tool.category);
  const relatedTools = getRelatedTools(tool);
  const relatedGuides = GUIDES.filter((g) => g.relatedToolSlugs.includes(tool.slug));

  const toolPath = `/tools/${tool.slug}`;
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: category?.name ?? "Tools", path: `/categories/${tool.category}` },
    { name: tool.name, path: toolPath },
  ]);
  const appJsonLd = buildToolSchema(tool, category);
  const howToJsonLd = buildHowToSchema({
    name: `How to Use ${tool.name}`,
    description: tool.outcomeStatement,
    steps: tool.instructions,
    path: toolPath,
  });
  const faqJsonLd =
    tool.faqs.length > 0 ? buildFaqSchema(tool.faqs, toolPath) : null;

  return (
    <div
      data-tool-workspace=""
      className="padding-global pt-[calc(var(--nav-height)+1.75rem)] pb-24"
    >
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={appJsonLd} />
      <JsonLd data={howToJsonLd} />
      {faqJsonLd && <JsonLd data={faqJsonLd} />}

      <div className="container-workspace">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: category?.name ?? "Tools", href: `/categories/${tool.category}` },
            { label: tool.name },
          ]}
        />

        {/* Intro header — centred editorial pattern */}
        <div className="mt-6 mb-10 text-center flex flex-col items-center">
          <p className="eyebrow-m mb-4">{category?.name ?? "Browser tool"}</p>
          <h1 className="heading-xl text-[var(--theme-heading)] max-w-5xl">{tool.name}</h1>
          <p className="mt-5 text-[0.95rem] sm:text-base text-[var(--theme-text-muted)] max-w-xl leading-relaxed">
            {tool.outcomeStatement}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <VerifiedLocalBadge tool={tool} />
            <AccuracyBadge kind={tool.accuracy} />
          </div>
        </div>

        <ToolFlowProvider>
          <div className="mb-4">
            <ToolStepper steps={tool.instructions} />
          </div>

          {/* Interactive Tool Workspace (task first — above the fold) */}
          <section
            aria-label={`${tool.name} workspace`}
            className="tool-workspace bg-[var(--theme-surface)] p-5 sm:p-8"
          >
            {children}
          </section>
        </ToolFlowProvider>

        {/* AdSlot strictly placed outside interactive workspace & review panels */}
        <AdSlot slotId={`tool-${tool.id}-below`} placement="below-tool" />

        {/* Trust, Accuracy & Limits Row */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="tool-info">
            <h2 className="label-caps !text-[1.05rem] flex items-center gap-2 text-[var(--theme-heading)]">
              <Info className="w-4 h-4 text-[var(--swatch-accent)]" aria-hidden="true" />
              <span>Supported Formats, Limits &amp; Accuracy</span>
            </h2>
            <p className="mt-2 text-sm text-[var(--theme-text-muted)] leading-relaxed">
              {tool.accuracyNote}
            </p>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex flex-wrap gap-2">
                <dt className="font-semibold text-[var(--theme-text)]">Supported:</dt>
                <dd className="text-[var(--theme-text-muted)]">{tool.supportedFormats.join(", ")}</dd>
              </div>
              {tool.maxFileLabel && (
                <div className="flex flex-wrap gap-2">
                  <dt className="font-semibold text-[var(--theme-text)]">Configured limit:</dt>
                  <dd className="text-[var(--theme-text-muted)]">{tool.maxFileLabel}</dd>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <dt className="font-semibold text-[var(--theme-text)]">Processing:</dt>
                <dd className="text-[var(--theme-text-muted)]">
                  Client-side browser execution ({" "}
                  <Link href="/guides/verify-local-processing" className="text-[var(--swatch-accent)] underline">
                    how to verify
                  </Link>
                  )
                </dd>
              </div>
            </dl>
          </section>

          <section className="tool-info">
            <h2 className="label-caps !text-[1.05rem] flex items-center gap-2 text-[var(--theme-heading)]">
              <AlertTriangle className="w-4 h-4 text-[var(--swatch-coral)]" aria-hidden="true" />
              <span>Honest Limitations</span>
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--theme-text-muted)] list-disc pl-5 leading-relaxed">
              {tool.limitations.map((lim, i) => (
                <li key={i}>{lim}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Instructions & FAQs */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="tool-info">
            <h2 className="label-caps !text-[1.05rem] flex items-center gap-2 text-[var(--theme-heading)]">
              <ListChecks className="w-4 h-4 text-[var(--swatch-accent)]" aria-hidden="true" />
              <span>How to Use {tool.name}</span>
            </h2>
            <ol className="mt-3 space-y-2.5 text-sm text-[var(--theme-text-muted)] list-decimal pl-5 leading-relaxed">
              {tool.instructions.map((step, i) => (
                <li key={i} id={`step-${i + 1}`}>
                  {step}
                </li>
              ))}
            </ol>
          </section>

          <section className="tool-info">
            <h2 className="label-caps !text-[1.05rem] flex items-center gap-2 text-[var(--theme-heading)]">
              <HelpCircle className="w-4 h-4 text-[var(--swatch-sky)]" aria-hidden="true" />
              <span>Frequently Asked Questions</span>
            </h2>
            <dl className="mt-3 space-y-4 text-sm">
              {tool.faqs.map((faq, i) => (
                <div key={i}>
                  <dt className="font-semibold text-[var(--theme-text)]">{faq.question}</dt>
                  <dd className="mt-1 text-[var(--theme-text-muted)] leading-relaxed">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* Related Walkthrough Guides */}
        {relatedGuides.length > 0 && (
          <section aria-label="Related guides" className="mt-6 tool-info">
            <h2 className="label-caps !text-[1.05rem] flex items-center gap-2 text-[var(--theme-heading)]">
              <BookOpen className="w-4 h-4 text-[var(--swatch-accent)]" aria-hidden="true" />
              <span>Related Guides &amp; Methodology</span>
            </h2>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedGuides.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="block p-3 border border-[var(--theme-border)] hover:border-[var(--swatch-accent)] no-underline text-[var(--theme-text)] transition-colors"
                  >
                    <p className="text-sm font-semibold">{g.title}</p>
                    <p className="text-xs text-[var(--theme-text-muted)] mt-1 line-clamp-2">
                      {g.summary}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Cross-Linked Related Tools (PRD v2 §6.4) */}
        {relatedTools.length > 0 && (
          <section aria-label="Related tools" className="mt-10">
            <h2 className="heading-m text-center text-[var(--theme-heading)] mb-6">
              Next Steps &amp; Related Tools
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedTools.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/tools/${rel.slug}`}
                  className="tool-next no-underline text-[var(--theme-text)] flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--swatch-accent)]">
                      {rel.wave === 1 ? "AI Prep" : "Core Tool"}
                    </span>
                    <h3 className="text-base font-bold mt-1">{rel.name}</h3>
                    <p className="text-xs text-[var(--theme-text-muted)] mt-1 leading-relaxed">
                      {rel.shortDescription}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--swatch-accent)]">
                    Open tool <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
