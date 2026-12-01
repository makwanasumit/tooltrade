import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { EXAM_SPECS } from "@/lib/content/exam-specs";
import { Breadcrumbs } from "@/components/tools/seo/Breadcrumbs";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo/schema";
import { createPageMetadata } from "@/lib/seo/site";

const TITLE = "Exam Photo & Signature Size — IBPS, SSC, UGC-NET Resizer";
const DESCRIPTION =
  "Official photo and signature sizes for IBPS, SSC, UGC-NET and CSIR-NET, checked against each notice, with a free resizer that hits the KB limits on your device.";

export const metadata: Metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/exam-photo-signature-size",
  keywords: ["exam photo size", "exam signature size", "photo resize for exam form", "signature resize kb", ...EXAM_SPECS.flatMap((s) => s.keywords.slice(0, 2))],
});

export default function ExamPhotoSignatureIndexPage() {
  return (
    <div className="padding-global pt-[calc(var(--nav-height)+2rem)] pb-24">
      <JsonLd data={buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Exam photo & signature sizes", path: "/exam-photo-signature-size" },
      ])} />
      <JsonLd data={buildCollectionPageSchema({
        path: "/exam-photo-signature-size",
        name: TITLE,
        description: DESCRIPTION,
        items: EXAM_SPECS.map((spec) => ({ name: spec.title, path: `/exam-photo-signature-size/${spec.slug}` })),
      })} />
      <div className="container-editorial max-w-4xl space-y-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Exam photo & signature sizes" }]} />
        <header className="space-y-4">
          <h1 className="heading-l text-[var(--theme-heading)]">Exam photo &amp; signature sizes</h1>
          <p className="text-lg text-[var(--theme-text-muted)] leading-relaxed">
            Each page lists the official upload sizes for one exam and opens the resizer with them filled in. Your photo is resized in your browser and never uploaded here.
          </p>
          <p className="tool-local-note">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>We only list exams whose sizes we could check in the official notice, and each page links to it. Need a different form? Use the <Link href="/tools/photo-signature-resizer" className="underline underline-offset-2">Photo &amp; Signature Resizer</Link> with the sizes printed on your notice.</span>
          </p>
        </header>
        <ul className="grid gap-4 sm:grid-cols-2">
          {EXAM_SPECS.map((spec) => (
            <li key={spec.slug}>
              <Link href={`/exam-photo-signature-size/${spec.slug}`} className="tool-card h-full no-underline text-[var(--theme-text)] flex items-start justify-between gap-3 hover:border-[var(--swatch-accent)]">
                <span className="space-y-1">
                  <span className="block font-bold">{spec.name}</span>
                  <span className="block text-sm text-[var(--theme-text-muted)]">
                    {spec.presets.map((p) => `${p.label}: ${p.minKb}–${p.maxKb} KB`).join(" · ")}
                  </span>
                  <span className="block text-xs text-[var(--theme-text-muted)]">{spec.covers}</span>
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 mt-1 text-[var(--swatch-accent)]" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
