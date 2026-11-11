"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { DrawLine } from "@/components/motion/DrawLine";
import { CATEGORIES, getToolsByCategory } from "@/lib/tools/registry";
import type { ThemeVariant } from "@/lib/tools/types";

/** Saturated frame colour per category theme (flat colour blocks, no tints). */
const FRAME: Record<ThemeVariant, { bg: string; fg: string }> = {
  "theme-accent": { bg: "#5B2BFF", fg: "#FFFFFF" },
  "theme-coral": { bg: "#FF4D2E", fg: "#FFFFFF" },
  "theme-volt": { bg: "#D6F23A", fg: "#0F0F0F" },
  "theme-sky": { bg: "#2F6BFF", fg: "#FFFFFF" },
  "theme-mint": { bg: "#17A673", fg: "#FFFFFF" },
};

export function CategoryShowcaseSection() {
  return (
    <section className="section_services padding-global py-24 md:py-36">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-14 md:mb-20">
          <ScrollReveal mode="element">
            <p className="eyebrow-m mb-4">Seven task families</p>
          </ScrollReveal>
          <ScrollReveal mode="chars">
            <h2 className="heading-xl text-[var(--theme-heading)]">
              Pick a <span className="heading-alt">task</span>
            </h2>
          </ScrollReveal>
        </div>

        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-12 md:gap-x-4">
          {CATEGORIES.map((cat) => {
            const tools = getToolsByCategory(cat.slug);
            const frame = FRAME[cat.themeVariant];
            return (
              <li key={cat.slug} className="services-cards_item w-full max-w-[17rem] sm:w-[15.5rem] transition-transform duration-500">
                <TransitionLink
                  href={`/categories/${cat.slug}`}
                  data-cursor-marquee-text="Open category →"
                  className="group block p-3 no-underline aspect-[4/5] sm:aspect-[2/3] flex flex-col"
                  style={{ backgroundColor: frame.bg, color: frame.fg }}
                >
                  {/* "Media" panel: the tools inside this family */}
                  <div className="flex-1 bg-[#0f0f0f] text-[#f4f2ee] p-4 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-start justify-between">
                      <span className="heading-l text-[#d6f23a]" aria-label={`${tools.length} tools`}>
                        {String(tools.length).padStart(2, "0")}
                      </span>
                      <span className="w-7 h-7 inline-flex items-center justify-center bg-[#f4f2ee] text-[#0f0f0f] transition-transform duration-300 group-hover:translate-x-0.5">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {tools.slice(0, 4).map((t) => (
                        <li key={t.id} className="label-caps !text-[0.78rem] !font-semibold opacity-90 truncate">
                          {t.name}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 pb-1 text-center">
                    <h3 className="heading-m">{cat.shortName}</h3>
                    <p className="mt-2 font-[family-name:var(--font-alt)] text-[1.05rem] leading-tight opacity-95 line-clamp-2">
                      {cat.tagline}
                    </p>
                  </div>
                </TransitionLink>
              </li>
            );
          })}
        </ul>

        <div className="mt-16 flex justify-center">
          <TransitionLink href="/tools" className="serif-link">
            <DrawLine always className="[&_[data-draw-line-box]]:text-[var(--swatch-accent)]">
              See every tool
            </DrawLine>
            <span className="serif-link__arrow" aria-hidden="true">
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
            </span>
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
