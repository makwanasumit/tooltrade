"use client";

import React, { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Search, ArrowRight, ArrowDown, Sparkles, Lock, FileCode2, Image as ImageIcon } from "lucide-react";
import { TextReveal } from "@/components/motion/TextReveal";
import { VariableWeightText } from "@/components/motion/VariableWeightText";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { DrawLine } from "@/components/motion/DrawLine";
import { useMotion } from "@/components/motion/MotionProvider";
import { AVAILABLE_TOOL_COUNT, TOOLS_REGISTRY } from "@/lib/tools/registry";
import { isToolDiscoverable } from "@/lib/tools/availability";
import { TrustMarquee } from "./TrustMarquee";

const HERO_PREVIEW_CARDS = [
  {
    id: "card-compress",
    title: "Image Compressor",
    metric: "−74% size",
    detail: "2.4 MB → 618 KB WebP",
    bg: "#FF4D2E",
    fg: "#FFFFFF",
    icon: ImageIcon,
    href: "/tools/image-compressor",
  },
  {
    id: "card-redact",
    title: "Safe-to-Paste Redactor",
    metric: "4 masked",
    detail: "sk_live_••• → [API_KEY_1]",
    bg: "#5B2BFF",
    fg: "#FFFFFF",
    icon: Lock,
    href: "/tools/pii-redactor",
  },
  {
    id: "card-json",
    title: "LLM JSON Repair",
    metric: "3 fixes",
    detail: "Closed fence + trailing comma",
    bg: "#D6F23A",
    fg: "#0F0F0F",
    icon: FileCode2,
    href: "/tools/llm-json-repair",
  },
  {
    id: "card-token",
    title: "Token & Context Calc",
    metric: "18,420 tokens",
    detail: "14% of 128k context",
    bg: "#2F6BFF",
    fg: "#FFFFFF",
    icon: Sparkles,
    href: "/tools/token-counter",
  },
] as const;

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const { isDesktopFinePointer, reducedMotion } = useMotion();

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS_REGISTRY.filter(
      (tool) =>
        isToolDiscoverable(tool) &&
        (tool.name.toLowerCase().includes(q) ||
          tool.shortDescription.toLowerCase().includes(q) ||
          tool.keywords.some((kw) => kw.includes(q))),
    ).slice(0, 6);
  }, [query]);

  // Extrafazant Hero Cursor Cards (300px movement threshold + ±8deg tilt)
  useGSAP(
    () => {
      const hero = heroRef.current;
      const cardContainer = cardsContainerRef.current;
      if (!hero || !cardContainer || !isDesktopFinePointer || reducedMotion) return;

      const cardEls = Array.from(cardContainer.querySelectorAll<HTMLElement>("[data-cursor-cards-media]"));
      if (cardEls.length === 0) return;

      let lastSwitchX = 0;
      let lastSwitchY = 0;
      let currentIdx = 0;
      const threshold = 260;

      const xTo = gsap.quickTo(cardContainer, "x", { duration: 0.45, ease: "power2.out" });
      const yTo = gsap.quickTo(cardContainer, "y", { duration: 0.45, ease: "power2.out" });
      const rotTo = gsap.quickTo(cardContainer, "rotation", { duration: 0.45, ease: "power2.out" });

      gsap.set(cardEls[0]!, { autoAlpha: 1 });
      gsap.set(cardContainer, { autoAlpha: 0 });
      let shown = false;
      const onLeave = () => {
        shown = false;
        gsap.to(cardContainer, { autoAlpha: 0, duration: 0.25, ease: "power2.out" });
      };

      const onMove = (e: PointerEvent) => {
        const rect = hero.getBoundingClientRect();
        const relX = e.clientX - rect.left;
        const relY = e.clientY - rect.top;

        // Avoid obscuring search bar interactions when pointer is directly inside form controls
        const normX = (relX / rect.width - 0.5) * 2;
        const clampedRot = Math.max(-8, Math.min(8, normX * 8));

        xTo(relX + 28);
        yTo(relY - 110);
        if (!shown) {
          shown = true;
          gsap.to(cardContainer, { autoAlpha: 1, duration: 0.3, ease: "power2.out" });
        }
        rotTo(clampedRot);

        const dist = Math.hypot(relX - lastSwitchX, relY - lastSwitchY);
        if (dist > threshold) {
          lastSwitchX = relX;
          lastSwitchY = relY;
          const prevEl = cardEls[currentIdx];
          currentIdx = (currentIdx + 1) % cardEls.length;
          const nextEl = cardEls[currentIdx];
          setActiveCardIdx(currentIdx);

          if (prevEl) {
            gsap.to(prevEl, { autoAlpha: 0, duration: 0.25, ease: "power2.out", overwrite: true });
          }
          if (nextEl) {
            gsap.fromTo(
              nextEl,
              { autoAlpha: 0, scale: 0.92 },
              { autoAlpha: 1, scale: 1, duration: 0.35, ease: "power2.out", overwrite: true },
            );
          }
        }
      };

      hero.addEventListener("pointermove", onMove, { passive: true });
      hero.addEventListener("pointerleave", onLeave);
      return () => {
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: heroRef, dependencies: [isDesktopFinePointer, reducedMotion] },
  );

  return (
    <header
      ref={heroRef}
      data-cursor-cards=""
      data-cursor-cards-threshold="260"
      className="section_hero relative overflow-hidden min-h-[100svh] flex flex-col"
    >
      {/* Cursor-following tool preview cards (desktop, behind the headline) */}
      <div
        ref={cardsContainerRef}
        data-cursor-cards-medias=""
        className="hidden lg:block pointer-events-none absolute top-0 left-0 w-72 h-48 z-0"
        aria-hidden="true"
      >
        {HERO_PREVIEW_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              data-cursor-cards-media=""
              className={`cursor-card_media absolute inset-0 p-3 flex flex-col ${i === activeCardIdx ? "on" : ""}`}
              style={{ backgroundColor: card.bg, color: card.fg }}
            >
              <div className="flex-1 bg-[#0f0f0f] text-[#f4f2ee] p-4 flex flex-col justify-between">
                <span className="inline-flex items-center gap-1.5 label-caps !text-[0.7rem] opacity-80">
                  <Icon className="w-3.5 h-3.5" />
                  {card.title}
                </span>
                <span className="font-mono text-xs opacity-80">{card.detail}</span>
              </div>
              <p className="heading-s mt-2 text-center">{card.metric}</p>
            </div>
          );
        })}
      </div>

      <div className="padding-global relative z-10 flex-1 flex items-center justify-center pt-[calc(var(--nav-height)+2rem)] pb-12">
        <div className="mx-auto max-w-6xl text-center">
          <TextReveal mode="lines" as="p" className="eyebrow-l mb-5 sm:mb-7">
            Free browser tools,
            <br />
            zero uploads
          </TextReveal>

          <TextReveal mode="chars" as="h1" className="heading-xxl text-[var(--theme-heading)]">
            <VariableWeightText weightRest={800} weightNear={300} radius={420}>
              Useful tools,
            </VariableWeightText>
            <br />
            <VariableWeightText weightRest={800} weightNear={300} radius={420}>
              ready{" "}
            </VariableWeightText>
            <span className="heading-alt">right here</span>
          </TextReveal>

          <div className="mt-8 sm:mt-10 flex justify-center">
            <TransitionLink href="/tools" className="serif-link" data-cursor-marquee-text={`All ${AVAILABLE_TOOL_COUNT} tools →`}>
              <DrawLine always className="[&_[data-draw-line-box]]:text-[var(--swatch-accent)]">
                Explore the tools
              </DrawLine>
              <span className="serif-link__arrow" aria-hidden="true">
                <ArrowDown className="w-3.5 h-3.5" strokeWidth={2.5} />
              </span>
            </TransitionLink>
          </div>

          {/* Task-first search — compact, square */}
          <div className="mt-10 mx-auto max-w-xl relative z-20 text-left">
            <label htmlFor="hero-tool-search" className="sr-only">
              Search for a tool by task or format
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[var(--theme-text-muted)] absolute left-4 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="hero-tool-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a tool: compress JPG, merge PDF, fix JSON…"
                className="tool-input pl-11 pr-4 !py-3.5 !border-0 !bg-white text-[0.95rem]"
              />
            </div>

            {query.trim().length > 0 && (
              <div
                role="region"
                aria-label="Matching tools"
                className="absolute left-0 right-0 mt-1 bg-white p-1.5 divide-y divide-[var(--theme-border)] shadow-[0_24px_48px_-24px_rgba(15,15,15,0.35)]"
              >
                {searchResults.length > 0 ? (
                  searchResults.map((tool) => (
                    <TransitionLink
                      key={tool.id}
                      href={`/tools/${tool.slug}`}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-[var(--swatch-volt)] no-underline text-[var(--theme-text)] transition-colors"
                    >
                      <div>
                        <p className="label-caps !text-[0.85rem]">{tool.name}</p>
                        <p className="text-xs text-[var(--theme-text-muted)] line-clamp-1 mt-1">
                          {tool.shortDescription}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </TransitionLink>
                  ))
                ) : (
                  <div className="px-3 py-3 text-sm text-[var(--theme-text-muted)]">
                    No matching tools for &ldquo;{query}&rdquo;.{" "}
                    <TransitionLink href="/tools" className="text-[var(--swatch-accent)] font-semibold">
                      Browse all {AVAILABLE_TOOL_COUNT} tools →
                    </TransitionLink>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* File-format marquee along the bottom edge */}
      <TrustMarquee />
    </header>
  );
}
