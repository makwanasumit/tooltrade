import React from "react";
import type { Metadata } from "next";
import { HeroSection } from "@/components/home/HeroSection";
import { IntroCollageSection } from "@/components/home/IntroCollageSection";
import { FeaturedStackSection } from "@/components/home/FeaturedStackSection";
import { CategoryShowcaseSection } from "@/components/home/CategoryShowcaseSection";
import { TrustGridSection } from "@/components/home/TrustGridSection";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { GUIDES } from "@/lib/content/guides";
import { CATEGORIES, TOOLS_REGISTRY } from "@/lib/tools/registry";
import { ChipButton } from "@/components/ui/ChipButton";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import {
  buildCollectionPageSchema,
  buildFaqSchema,
} from "@/lib/seo/schema";
import { CORE_KEYWORDS, SITE_NAME, createPageMetadata } from "@/lib/seo/site";
import { ArrowRight } from "lucide-react";

const HOME_FAQS = [
  {
    question: "Do Everyday Tools Hub utilities upload my files or text to a server?",
    answer:
      "No. All published tools execute directly inside your browser using JavaScript, Canvas, WebAssembly, and Web Workers. You can verify zero outbound uploads in your browser DevTools Network tab or run tools in offline mode after the page loads.",
  },
  {
    question: "What do the Exact, Estimated, and Heuristic accuracy labels mean?",
    answer:
      "Exact tools report deterministic math, RFC parsing, checksums, open BPE token tables (o200k_base and cl100k_base), or direct output byte counts. Estimated tools display transparent approximation ranges when proprietary specs are unavailable offline. Heuristic tools use pattern rules whose limitations are clearly noted.",
  },
  {
    question: "What AI Prep tools are included before pasting data into ChatGPT, Claude, or Gemini?",
    answer:
      "The AI Prep category includes Safe-to-Paste Redactor (masks emails, Luhn payment cards, IBANs, IPs, and API tokens locally with placeholder restoration), LLM JSON Repair & Schema Check, Token & Context Calculator, and Hidden Text & Invisible Character Scanner.",
  },
  {
    question: "Are the PDF, image, JSON, and QR tools free without an account?",
    answer:
      "Yes. Every utility across all 7 categories is free to use with no sign-up, login wall, or file watermark.",
  },
] as const;

export const metadata: Metadata = createPageMetadata({
  title: `${SITE_NAME} — Local Browser Utilities & AI Prep Tools`,
  description:
    "Compress images, merge PDFs, count words, format JSON, generate QR codes, redact PII before AI chat, and repair broken LLM JSON locally in your browser.",
  path: "/",
  keywords: CORE_KEYWORDS,
  hasCustomOgImage: true,
});

export default function HomePage() {
  const publishedTools = TOOLS_REGISTRY.filter((t) => t.status === "published");
  const homeCollectionLd = buildCollectionPageSchema({
    path: "/",
    name: `${SITE_NAME} — Browser-Local Tool Directory`,
    description:
      `${publishedTools.length} browser-local utilities across ${CATEGORIES.length} categories: AI Prep, Images, PDF, Text, Developer, QR Codes, and Date Calculators.`,
    items: [
      ...CATEGORIES.map((c) => ({
        name: c.name,
        path: `/categories/${c.slug}`,
        description: c.tagline,
      })),
      ...publishedTools.map((t) => ({
        name: t.name,
        path: `/tools/${t.slug}`,
        description: t.shortDescription,
      })),
    ],
  });
  const homeFaqLd = buildFaqSchema(HOME_FAQS, "/");

  return (
    <>
      <JsonLd data={homeCollectionLd} />
      <JsonLd data={homeFaqLd} />

      <HeroSection />
      <IntroCollageSection />
      <FeaturedStackSection />
      <CategoryShowcaseSection />
      <TrustGridSection />

      {/* Practical guides preview */}
      <section className="padding-global pb-16 md:pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <p className="eyebrow-m mb-4">Reviewed walkthroughs</p>
            <ScrollReveal mode="chars">
              <h2 className="heading-xl text-[var(--theme-heading)]">
                Practical <span className="heading-alt">guides</span>
              </h2>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {GUIDES.slice(0, 3).map((guide) => (
              <TransitionLink
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="tool-next !p-7 no-underline text-[var(--theme-text)] flex flex-col justify-between gap-8 min-h-[16rem]"
              >
                <div>
                  <span className="font-mono text-[11px] text-[var(--theme-text-muted)]">
                    {guide.categoryLabel} · {guide.readingMinutes} min read
                  </span>
                  <h3 className="heading-s mt-3">{guide.title}</h3>
                  <p className="mt-3 text-sm text-[var(--theme-text-muted)] leading-relaxed">{guide.summary}</p>
                </div>
                <span className="serif-link !text-[1.1rem]">
                  Read guide
                  <span className="serif-link__arrow" aria-hidden="true">
                    <ArrowRight className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                </span>
              </TransitionLink>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <ChipButton href="/guides" tone="ink">All guides</ChipButton>
          </div>
        </div>
      </section>

      {/* Answer-Engine-Ready Direct Questions & Answers */}
      <section aria-labelledby="home-faq-heading" className="padding-global pb-24 md:pb-32">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <p className="eyebrow-m mb-4">Quick answers</p>
            <h2 id="home-faq-heading" className="heading-xl text-[var(--theme-heading)]">
              Common <span className="heading-alt">questions</span>
            </h2>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HOME_FAQS.map((item) => (
              <div
                key={item.question}
                className="tool-info flex flex-col gap-2.5"
              >
                <dt className="text-base font-bold text-[var(--theme-heading)] leading-snug">
                  {item.question}
                </dt>
                <dd className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
