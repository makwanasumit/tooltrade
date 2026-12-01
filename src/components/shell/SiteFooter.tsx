"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { DrawLine } from "@/components/motion/DrawLine";
import { VariableWeightText } from "@/components/motion/VariableWeightText";
import { ChipButton } from "@/components/ui/ChipButton";
import { ScrollTopBtn } from "@/components/ui/ScrollTopBtn";
import { useMotion } from "@/components/motion/MotionProvider";
import { CATEGORIES, AVAILABLE_TOOL_COUNT } from "@/lib/tools/registry";

const TRAIL_STICKERS = [
  { label: "0 KB Uploaded", bg: "#5B2BFF", fg: "#FFFFFF" },
  { label: "Diff Checked", bg: "#FF4D2E", fg: "#FFFFFF" },
  { label: "Exact / Est.", bg: "#D6F23A", fg: "#0F0F0F" },
  { label: "Local Worker", bg: "#2F6BFF", fg: "#FFFFFF" },
  { label: "No Account", bg: "#17A673", fg: "#FFFFFF" },
];

const FOOTER_COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Categories",
    links: CATEGORIES.map((c) => ({ href: `/categories/${c.slug}`, label: c.name })),
  },
  {
    title: "Trust & guides",
    links: [
      { href: "/accuracy", label: "Accuracy & corpus results" },
      { href: "/guides/verify-local-processing", label: "Verify local processing" },
      { href: "/guides", label: "All task guides" },
      { href: "/exam-photo-signature-size", label: "Exam photo & signature sizes" },
      { href: "/about", label: "About & standards" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/privacy-policy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of use" },
      { href: "/cookie-preferences", label: "Cookie preferences" },
      { href: "/accessibility", label: "Accessibility" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  const trailRef = useRef<HTMLDivElement>(null);
  const { isDesktopFinePointer, reducedMotion } = useMotion();

  useEffect(() => {
    const container = trailRef.current;
    if (!container || !isDesktopFinePointer || reducedMotion) return;

    let lastX = 0;
    let lastY = 0;
    let index = 0;
    const minSpacing = 88;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (Math.hypot(x - lastX, y - lastY) < minSpacing) return;
      lastX = x;
      lastY = y;

      const sticker = TRAIL_STICKERS[index % TRAIL_STICKERS.length]!;
      index++;

      const badge = document.createElement("div");
      badge.className = "created-trail-img pointer-events-none select-none";
      badge.style.left = `${x}px`;
      badge.style.top = `${y}px`;
      badge.style.transform = "translate(-50%, -50%)";
      badge.innerHTML = `<span style="display:inline-block;padding:0.5rem 0.8rem;font-family:var(--font-heading);font-stretch:68%;font-weight:900;text-transform:uppercase;font-size:1.1rem;line-height:0.9;white-space:nowrap;background:${sticker.bg};color:${sticker.fg};">${sticker.label}</span>`;

      container.appendChild(badge);

      const angle = (Math.random() - 0.5) * 26;
      gsap.fromTo(
        badge,
        { scale: 0.45, opacity: 0, rotation: angle - 10 },
        {
          scale: 1,
          opacity: 0.94,
          rotation: angle,
          duration: 0.35,
          ease: "back.out(2)",
          onComplete: () => {
            gsap.to(badge, {
              y: 28,
              scale: 0.72,
              opacity: 0,
              duration: 0.75,
              delay: 0.25,
              ease: "power2.in",
              onComplete: () => badge.remove(),
            });
          },
        },
      );
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => container.removeEventListener("pointermove", onPointerMove);
  }, [isDesktopFinePointer, reducedMotion]);

  return (
    <footer className="footer theme-dark" data-nav-theme="dark">
      {/* CTA band with sticker trail */}
      <div
        ref={trailRef}
        data-image-trail=""
        className="footer-cta padding-global pt-36 pb-28 md:pt-44 md:pb-36"
      >
        <div className="relative z-10 mx-auto max-w-5xl text-center flex flex-col items-center">
          <h2 className="heading-xl text-[var(--swatch-dark-ink)]">
            <VariableWeightText weightRest={800} weightNear={300} radius={400}>
              Need a tool?
            </VariableWeightText>
            <br />
            <span className="heading-alt">Start right here</span>
          </h2>
          <p className="mt-6 text-[0.95rem] text-[var(--swatch-dark-muted)] max-w-md">
            No account, no upload. Check the network tab yourself — it takes a minute.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <ChipButton href="/tools" tone="volt">
              Explore all {AVAILABLE_TOOL_COUNT} tools
            </ChipButton>
            <TransitionLink href="/guides/verify-local-processing" className="serif-link text-[var(--swatch-dark-ink)]">
              <DrawLine always className="[&_[data-draw-line-box]]:text-[var(--swatch-accent-glow)]">
                How to verify
              </DrawLine>
            </TransitionLink>
          </div>
        </div>
      </div>

      {/* Footer navigation */}
      <div className="padding-global pb-8">
        <div className="border-t border-[var(--swatch-dark-border)] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 flex items-start justify-between lg:block">
            <p className="label-caps !text-[clamp(3rem,7vw,6rem)] !font-black !leading-[0.8] text-[var(--swatch-dark-ink)]">
              Everyday
              <br />
              <span className="text-[var(--swatch-accent-glow)]">Tools</span>
            </p>
            <div className="lg:hidden">
              <ScrollTopBtn />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-10">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="label-caps !text-[0.9rem] text-[var(--swatch-dark-ink)] mb-4">{col.title}</p>
                <ul className="space-y-2">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <TransitionLink
                        href={l.href}
                        className="font-[family-name:var(--font-alt)] text-[1.1rem] leading-tight text-[var(--swatch-dark-muted)] hover:text-[var(--swatch-dark-ink)] no-underline transition-colors"
                      >
                        <DrawLine>{l.label}</DrawLine>
                      </TransitionLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 pt-5 border-t border-[var(--swatch-dark-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-[family-name:var(--font-alt)] text-[0.95rem] text-[var(--swatch-dark-muted)]">
          <p>© {new Date().getFullYear()} Everyday Tools Hub</p>
          <p>Runs in your browser · WCAG 2.2 AA</p>
          <div className="hidden lg:block">
            <ScrollTopBtn />
          </div>
        </div>
      </div>
    </footer>
  );
}
