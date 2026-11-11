"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMotion } from "@/components/motion/MotionProvider";

/** File formats the hub handles — rendered as "logo" wordmarks, each in its own type treatment. */
const MARQUEE_ITEMS: { label: string; style: "caps" | "serif" | "mono" | "box" }[] = [
  { label: "JPG", style: "caps" },
  { label: "WebP", style: "serif" },
  { label: "{ json }", style: "mono" },
  { label: "PDF", style: "box" },
  { label: "PNG", style: "caps" },
  { label: "QR code", style: "serif" },
  { label: "tokens", style: "mono" },
  { label: "ZIP", style: "box" },
  { label: "Word count", style: "serif" },
  { label: "PII", style: "caps" },
];

const STYLE_CLASS: Record<(typeof MARQUEE_ITEMS)[number]["style"], string> = {
  caps: "label-caps !text-[1.6rem] sm:!text-[2rem] !font-black",
  serif: "font-[family-name:var(--font-alt)] text-[1.6rem] sm:text-[2.1rem] leading-none",
  mono: "font-mono text-[1.2rem] sm:text-[1.5rem] font-bold tracking-tight",
  box: "label-caps !text-[1.1rem] sm:!text-[1.35rem] !font-black px-2 py-1 border-[2.5px] border-current",
};

export function TrustMarquee() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useMotion();

  useGSAP(
    () => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track || reducedMotion) return;

      const tween = gsap.to(track, {
        xPercent: -50,
        duration: 28,
        repeat: -1,
        ease: "none",
      });

      const st = ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const targetScale = self.direction === -1 ? -1 : 1;
          gsap.to(tween, { timeScale: targetScale, duration: 0.35, overwrite: true });
        },
      });

      return () => {
        st.kill();
        tween.kill();
      };
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  return (
    <div
      ref={rootRef}
      data-marquee-scroll-direction-target=""
      className="relative z-10 py-6 sm:py-8 overflow-hidden select-none text-[var(--swatch-accent)]"
      aria-label="Supported formats"
    >
      <div ref={trackRef} className="marquee-track items-center">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
            {MARQUEE_ITEMS.map((item, i) => (
              <span
                key={`${dup}-${i}`}
                className={`inline-flex items-center px-8 sm:px-12 whitespace-nowrap ${STYLE_CLASS[item.style]}`}
              >
                {item.label}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
