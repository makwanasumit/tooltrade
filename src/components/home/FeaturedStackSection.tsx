"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { useMotion } from "@/components/motion/MotionProvider";
import { ArrowUpRight } from "lucide-react";

const FEATURED_WORKFLOWS = [
  {
    id: "stack-redactor",
    slug: "/tools/pii-redactor",
    eyebrow: "AI Prep • Wave 1",
    title: "Safe-to-Paste Redactor",
    description:
      "Detect emails, phones, Luhn cards, IBANs, and API keys locally before pasting into chatbots — then swap originals back in memory.",
    badge: "Exact Checksums + Memory-Only Restore",
    bg: "#5B2BFF",
    ink: "#0F0F0F",
  },
  {
    id: "stack-json-repair",
    slug: "/tools/llm-json-repair",
    eyebrow: "AI Prep • Wave 1",
    title: "LLM JSON Repair",
    description:
      "Strip markdown fences, close truncated brackets, inspect every single syntax edit with undo, and check draft 2020-12 schemas.",
    badge: "Undoable Diff + Fix Prompt",
    bg: "#D6F23A",
    ink: "#0F0F0F",
  },
  {
    id: "stack-pdf-merge",
    slug: "/tools/merge-pdf",
    eyebrow: "Document Studio • Wave 0",
    title: "Merge & Split PDF",
    description:
      "Reorder pages with drag or keyboard, drop hidden author metadata, or extract exact ranges into a deterministic ZIP — zero uploads.",
    badge: "Web Worker • 0 KB Uploaded",
    bg: "#2F6BFF",
    ink: "#0F0F0F",
  },
  {
    id: "stack-image-compress",
    slug: "/tools/image-compressor",
    eyebrow: "Image Studio • Wave 0",
    title: "Image Compressor",
    description:
      "Shrink JPEG, PNG, and WebP photos with side-by-side preview, lossless metadata stripping, and batch ZIP downloads.",
    badge: "Off-Thread Worker + Batch ZIP",
    bg: "#FF4D2E",
    ink: "#0F0F0F",
  },
] as const;

export function FeaturedStackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useMotion();

  useGSAP(
    () => {
      const section = sectionRef.current;
      const pinEl = pinRef.current;
      const badgeEl = badgeRef.current;
      if (!section || !pinEl || reducedMotion) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 992px)", () => {
        const slides = Array.from(pinEl.querySelectorAll<HTMLElement>("[data-featured-stack-slide]"));
        if (slides.length < 2) return;

        const gap = 36;
        slides.forEach((slide, index) => {
          gsap.set(slide, {
            z: -index * gap,
            y: index * 18,
            scale: 1 - index * 0.045,
            zIndex: slides.length - index,
            autoAlpha: 1,
            transformOrigin: "center center",
          });
        });

        const tl = gsap.timeline({ paused: true });

        for (let i = 0; i < slides.length - 1; i++) {
          const current = slides[i]!;
          // Animate active front card flying up & away, while remaining cards step forward
          tl.to(
            current,
            {
              // Slide fully out of the clipped stack window — no fading, so cards never look see-through
              yPercent: -112,
              rotation: -3,
              duration: 1,
              ease: "power2.inOut",
            },
            i,
          );

          for (let j = i + 1; j < slides.length; j++) {
            const behind = slides[j]!;
            const offset = j - (i + 1);
            tl.to(
              behind,
              {
                z: -offset * gap,
                y: offset * 18,
                scale: 1 - offset * 0.045,
                duration: 1,
                ease: "power2.inOut",
              },
              i,
            );
          }
        }

        const st = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight * 0.85 * (slides.length - 1)}`,
          pin: pinEl,
          pinSpacing: true,
          scrub: 0.3,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            tl.progress(self.progress);
            if (badgeEl) {
              gsap.set(badgeEl, { rotation: self.progress * 180 });
            }
          },
        });

        return () => {
          st.kill();
          tl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      data-nav-theme="dark"
      data-featured-stack=""
      className="section_featured theme-dark relative"
    >
      <div
        ref={pinRef}
        data-featured-stack-pin=""
        className="padding-global py-24 lg:py-0 lg:min-h-screen flex flex-col justify-center"
      >
        <div className="w-full">
          <div className="relative text-center mb-10 lg:mb-14">
            <p className="eyebrow-m mb-4 !text-[var(--swatch-dark-ink)]">
              Not to miss — the tools
              <br />
              people open most
            </p>
            <ScrollReveal mode="chars">
              <h2 className="heading-xl text-[var(--swatch-dark-ink)]">
                Featured <span className="heading-alt">tools</span>
              </h2>
            </ScrollReveal>

            {/* Rotating circular scroll badge */}
            <div
              ref={badgeRef}
              data-featured-stack-badge=""
              aria-hidden="true"
              className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 w-24 h-24 items-center justify-center text-[var(--swatch-accent-glow)]"
            >
              <svg viewBox="0 0 100 100" className="w-24 h-24">
                <defs>
                  <path id="scrollCirclePath" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
                </defs>
                <text fill="currentColor" fontSize="10" fontWeight="800" letterSpacing="2.2">
                  <textPath href="#scrollCirclePath">SCROLL • STACK • SCROLL • STACK •</textPath>
                </text>
              </svg>
            </div>
          </div>

          {/* Desktop 3D stack / mobile stacked list */}
          <div
            data-featured-stack-root=""
            className="relative grid grid-cols-1 md:grid-cols-2 lg:block lg:h-[33rem] lg:overflow-hidden max-w-3xl mx-auto gap-5"
          >
            {FEATURED_WORKFLOWS.map((card) => (
              <div key={card.id} data-featured-stack-slide="" className="lg:absolute lg:inset-x-0 lg:top-0 lg:bottom-14">
                <TransitionLink
                  href={card.slug}
                  data-cursor-marquee-text="Open tool →"
                  className="h-full min-h-[22rem] p-3 sm:p-4 flex flex-col no-underline"
                  style={{ backgroundColor: card.bg }}
                >
                  <div className="relative flex-1 bg-[#0f0f0f] text-[#f4f2ee] p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-hidden">
                    <div className="flex items-start justify-between gap-4">
                      <span className="label-caps !text-[0.75rem] text-[#d6f23a]">{card.eyebrow}</span>
                      <span className="w-9 h-9 inline-flex items-center justify-center bg-[#f4f2ee] text-[#0f0f0f] shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>

                    <p className="max-w-lg text-sm sm:text-[0.95rem] leading-relaxed text-[#cfcbc2]">
                      {card.description}
                    </p>

                    <div>
                      <p className="font-mono text-[11px] text-[#9a978e] mb-2">{card.badge}</p>
                      <h3 className="heading-l text-[#f4f2ee]">{card.title}</h3>
                    </div>
                  </div>
                </TransitionLink>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

