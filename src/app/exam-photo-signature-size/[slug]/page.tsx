import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Camera, ExternalLink, FileCheck2, ShieldCheck } from "lucide-react";
import { EXAM_SPECS, getExamSpec } from "@/lib/content/exam-specs";
import { getToolBySlug } from "@/lib/tools/registry";
import { Breadcrumbs } from "@/components/tools/seo/Breadcrumbs";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import { buildBreadcrumbSchema, buildFaqSchema, buildWebPageSchema } from "@/lib/seo/schema";
import { createPageMetadata } from "@/lib/seo/site";
import { PhotoSignatureResizerTool } from "@/features/image-tools/PhotoSignatureResizerTool";

export function generateStaticParams() {
  return EXAM_SPECS.map((spec) => ({ slug: spec.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const spec = getExamSpec(slug);
  if (!spec) return { title: "Exam Not Found", robots: { index: false, follow: false } };
  return createPageMetadata({
    title: spec.title,
    description: spec.metaDescription,
    path: `/exam-photo-signature-size/${spec.slug}`,
    keywords: [...spec.keywords, "photo resize", "signature resize", "exam form photo"],
    modifiedTime: spec.reviewedAt,
  });
}

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function ExamPhotoSignaturePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const spec = getExamSpec(slug);
  if (!spec) notFound();

  const path = `/exam-photo-signature-size/${spec.slug}`;
  const related = ["image-cropper", "jpg-to-pdf", "image-metadata"]
    .map((id) => getToolBySlug(id))
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));
  const others = EXAM_SPECS.filter((other) => other.slug !== spec.slug);

  return (
    <div data-tool-workspace="" className="padding-global pt-[calc(var(--nav-height)+1.75rem)] pb-24">
      <JsonLd data={buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Exam photo & signature sizes", path: "/exam-photo-signature-size" },
        { name: spec.name, path },
      ])} />
      <JsonLd data={buildWebPageSchema({ path, name: spec.title, description: spec.metaDescription, dateModified: spec.reviewedAt })} />
      <JsonLd data={buildFaqSchema(spec.faqs, path)} />

      <div className="container-workspace space-y-8">
        <Breadcrumbs items={[
          { label: "Home", href: "/" },
          { label: "Exam photo & signature sizes", href: "/exam-photo-signature-size" },
          { label: spec.name },
        ]} />

        <header className="space-y-4 max-w-3xl">
          <h1 className="heading-l text-[var(--theme-heading)]">{spec.h1}</h1>
          <p className="text-lg text-[var(--theme-text-muted)] leading-relaxed">{spec.intro}</p>
          <p className="tool-local-note">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Checked against the official {spec.covers} on <time dateTime={spec.reviewedAt}>{formatDate(spec.reviewedAt)}</time>.
              Rules can change with each recruitment cycle, so compare with the notice for your exam.
            </span>
          </p>
        </header>

        {spec.livePhoto && (
          <div className="tool-notice" role="note">
            <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
            <p><strong>Live photo:</strong> {spec.livePhoto}</p>
          </div>
        )}

        <section aria-labelledby="sizes" className="space-y-3">
          <h2 id="sizes" className="text-xl font-bold text-[var(--theme-heading)]">Official sizes</h2>
          <div className="overflow-x-auto">
            <table className="tool-table">
              <thead><tr><th scope="col">Upload</th><th scope="col">Pixels</th><th scope="col">File size</th><th scope="col">Format</th></tr></thead>
              <tbody>
                {spec.presets.map((preset) => (
                  <tr key={preset.id}>
                    <th scope="row" className="text-left font-semibold">{preset.label}</th>
                    <td className="font-mono">{preset.pixelNote ? `${preset.width} × ${preset.height}*` : `${preset.width} × ${preset.height}`}</td>
                    <td className="font-mono">{preset.minKb}–{preset.maxKb} KB</td>
                    <td>JPG / JPEG</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {spec.presets.some((preset) => preset.pixelNote) && (
            <p className="tool-hint">* Not set by the notice: {spec.presets.filter((p) => p.pixelNote).map((p) => p.pixelNote).join(" ")}</p>
          )}
        </section>

        <section aria-labelledby="resize" className="tool-workspace bg-[var(--theme-surface)] p-5 sm:p-8 space-y-4">
          <h2 id="resize" className="text-xl font-bold text-[var(--theme-heading)]">Resize for {spec.name}</h2>
          <p className="tool-hint">Choose what you are resizing, add your image, then download a JPEG within the limits. Your image stays on this device.</p>
          <PhotoSignatureResizerTool presets={spec.presets} examName={spec.name} />
        </section>

        <section aria-labelledby="rules" className="space-y-4">
          <h2 id="rules" className="text-xl font-bold text-[var(--theme-heading)]">Rules from the notice</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {spec.presets.map((preset) => (
              <div key={preset.id} className="tool-card space-y-2">
                <h3 className="font-bold">{preset.label}</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--theme-text-muted)]">
                  {preset.rules.map((rule) => <li key={rule}>{rule}</li>)}
                </ul>
              </div>
            ))}
          </div>
          {spec.otherDocuments?.map((text) => (
            <p key={text} className="tool-local-note"><FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" /><span>{text}</span></p>
          ))}
        </section>

        <section aria-labelledby="sources" className="space-y-2">
          <h2 id="sources" className="text-xl font-bold text-[var(--theme-heading)]">Official sources</h2>
          <ul className="space-y-2 text-sm">
            {spec.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} rel="noopener noreferrer" target="_blank" className="inline-flex items-start gap-1.5 underline underline-offset-2">
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />{source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq" className="space-y-4">
          <h2 id="faq" className="text-xl font-bold text-[var(--theme-heading)]">Frequently asked questions</h2>
          <div className="space-y-3">
            {spec.faqs.map((faq) => (
              <details key={faq.question} className="tool-card">
                <summary className="font-semibold cursor-pointer">{faq.question}</summary>
                <p className="mt-2 text-sm text-[var(--theme-text-muted)] leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <nav aria-label="More tools" className="grid gap-4 sm:grid-cols-2">
          {[...others.map((other) => ({ href: `/exam-photo-signature-size/${other.slug}`, title: `${other.name} photo & signature size`, text: other.covers })),
            { href: "/tools/photo-signature-resizer", title: "Photo & Signature Resizer", text: "Any pixel size and KB range, for other forms." },
            ...related.map((tool) => ({ href: `/tools/${tool.slug}`, title: tool.name, text: tool.shortDescription }))]
            .map((link) => (
              <Link key={link.href} href={link.href} className="tool-card no-underline text-[var(--theme-text)] flex items-center justify-between gap-3 hover:border-[var(--swatch-accent)]">
                <span><span className="block font-bold text-sm">{link.title}</span><span className="block text-xs text-[var(--theme-text-muted)] mt-0.5 line-clamp-2">{link.text}</span></span>
                <ArrowRight className="w-4 h-4 shrink-0 text-[var(--swatch-accent)]" aria-hidden="true" />
              </Link>
            ))}
        </nav>
      </div>
    </div>
  );
}
