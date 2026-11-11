"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { useMotion } from "@/components/motion/MotionProvider";
import { Cpu, FileCheck2, Gauge, Microscope } from "lucide-react";

const TRUST_PILLARS = [
  {
    id: "pillar-worker",
    title: "Off-Thread Web Workers",
    desc: "Heavy image resizing, PDF assembly, and huge text scans run inside Web Workers so your UI stays responsive.",
    icon: Cpu,
    tint: "#5B2BFF",
    href: "/tools",
  },
  {
    id: "pillar-corpus",
    title: "Published Precision & Recall",
    desc: "Our PII and hidden-text detectors run the exact same code in production and our public synthetic corpus benchmark.",
    icon: Microscope,
    tint: "#D6F23A",
    href: "/accuracy",
  },
  {
    id: "pillar-audit",
    title: "Audit-Gated Local Badges",
    desc: "A tool cannot display 'Processed on your device' unless a dated network-inspection audit record exists in the registry.",
    icon: FileCheck2,
    tint: "#FF4D2E",
    href: "/guides/verify-local-processing",
  },
  {
    id: "pillar-vitals",
    title: "Built for Fast Task Completion",
    desc: "Zero artificial loading animations on tool pages, magic-byte file verification, and instant object URL memory cleanup.",
    icon: Gauge,
    tint: "#2F6BFF",
    href: "/tools/token-counter",
  },
] as const;

export function TrustGridSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const { isDesktopFinePointer, reducedMotion } = useMotion();

  useGSAP(
    () => {
      const list = listRef.current;
      if (!list || !isDesktopFinePointer || reducedMotion) return;

      const items = Array.from(list.querySelectorAll<HTMLElement>("[data-team-parallax-item]"));
      const triggers: gsap.core.Tween[] = [];

      items.forEach((item, index) => {
        const distance = index % 2 === 0 ? -45 : 45;
        const tween = gsap.to(item, {
          y: distance,
          ease: "none",
          scrollTrigger: {
            trigger: item,
            start: "clamp(top bottom)",
            end: "clamp(bottom top)",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        triggers.push(tween);
      });

      return () => triggers.forEach((t) => t.kill());
    },
    { scope: listRef, dependencies: [isDesktopFinePointer, reducedMotion] },
  );

  // Momentum Hover using GSAP InertiaPlugin
  const handleMomentumMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDesktopFinePointer || reducedMotion) return;
    const target = e.currentTarget.querySelector<HTMLElement>("[data-momentum-hover-target]");
    if (!target) return;

    const vx = Math.max(-180, Math.min(180, e.movementX * 9));
    const vy = Math.max(-180, Math.min(180, e.movementY * 9));
    const rot = Math.max(-6, Math.min(6, e.movementX * 0.45));

    gsap.to(target, {
      inertia: {
        x: { velocity: vx, end: 0 },
        y: { velocity: vy, end: 0 },
        rotation: { velocity: rot * 8, end: 0 },
        resistance: 950,
      },
      overwrite: "auto",
    });
  };

  return (
    <section className="section_team padding-global py-24 md:py-36 overflow-hidden">
      <div className="mx-auto max-w-6xl">
        <div className="relative text-center lg:text-left mb-16">
          <ScrollReveal mode="element">
            <p className="eyebrow-m mb-4">Architecture &amp; standards</p>
          </ScrollReveal>
          <ScrollReveal mode="chars">
            <h2 className="heading-xl text-[var(--theme-heading)]">
              <span className="heading-alt">Built to</span> inspect
            </h2>
          </ScrollReveal>

          {/* Scattered stickers */}
          <div className="mt-8 lg:mt-0 flex flex-wrap justify-center gap-3 lg:block" aria-hidden="true">
            <span className="lg:absolute lg:right-[18%] lg:top-0 inline-block rotate-[-8deg] bg-[var(--swatch-accent)] text-white px-3 py-2 label-caps !font-black !text-[1rem]">
              0 KB uploaded
            </span>
            <span className="lg:absolute lg:right-[2%] lg:top-[45%] inline-block rotate-[6deg] bg-[var(--swatch-volt)] text-[var(--swatch-ink)] px-3 py-2 label-caps !font-black !text-[1rem]">
              No eval()
            </span>
            <span className="lg:absolute lg:right-[30%] lg:bottom-[-1.5rem] inline-block rotate-[3deg] bg-[var(--swatch-coral)] text-white px-3 py-2 label-caps !font-black !text-[1rem]">
              WCAG 2.2 AA
            </span>
          </div>
        </div>

        <div ref={listRef} data-team-parallax="" className="team_list">
          {TRUST_PILLARS.map((item) => {
            const Icon = item.icon;
            const darkText = item.tint === "#D6F23A";
            return (
              <div
                key={item.id}
                data-team-parallax-item=""
                onPointerMove={handleMomentumMove}
                className="team_item"
              >
                <TransitionLink
                  href={item.href}
                  data-momentum-hover-target=""
                  className="block p-3 no-underline will-change-transform"
                  style={{ backgroundColor: item.tint, color: darkText ? "#0F0F0F" : "#FFFFFF" }}
                >
                  <div className="bg-[#f4f2ee] text-[#0f0f0f] p-6 min-h-[11rem] flex flex-col justify-between gap-6">
                    <Icon className="w-7 h-7" strokeWidth={1.75} />
                    <p className="text-sm leading-relaxed text-[#5a5750]">{item.desc}</p>
                  </div>
                  <h3 className="heading-s text-center pt-4 pb-1">{item.title}</h3>
                </TransitionLink>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
