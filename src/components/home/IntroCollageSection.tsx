"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ChipButton } from "@/components/ui/ChipButton";
import { useMotion } from "@/components/motion/MotionProvider";

/** Mini "screenshot" of the image compressor: before/after byte bars. */
function CompressMock() {
  return (
    <div className="h-full bg-[#0f0f0f] text-[#f4f2ee] p-5 flex flex-col justify-between">
      <span className="label-caps !text-[0.7rem] text-[#d6f23a]">image-compressor</span>
      <div className="space-y-3">
        <div>
          <div className="flex justify-between font-mono text-[11px] mb-1 opacity-80">
            <span>before</span>
            <span>2.4 MB</span>
          </div>
          <div className="h-3 bg-[#ff4d2e]" />
        </div>
        <div>
          <div className="flex justify-between font-mono text-[11px] mb-1 opacity-80">
            <span>after · webp</span>
            <span>618 KB</span>
          </div>
          <div className="h-3 w-[26%] bg-[#d6f23a]" />
        </div>
      </div>
      <p className="heading-m text-[#f4f2ee]">−74%</p>
    </div>
  );
}

/** Mini code block of the JSON repair output. */
function JsonMock() {
  return (
    <div className="h-full bg-[#121212] p-4 font-mono text-[11px] leading-[1.6]">
      <p className="text-[#8f8c83]">{"{"}</p>
      <p className="pl-3">
        <span className="text-[#d6f23a]">&quot;id&quot;</span>
        <span className="text-[#8f8c83]">: </span>
        <span className="text-[#ffb199]">42</span>
        <span className="text-[#8f8c83]">,</span>
      </p>
      <p className="pl-3">
        <span className="text-[#d6f23a]">&quot;email&quot;</span>
        <span className="text-[#8f8c83]">: </span>
        <span className="text-[#a8ecd0]">&quot;[EMAIL_1]&quot;</span>
        <span className="text-[#8f8c83]">,</span>
      </p>
      <p className="pl-3">
        <span className="text-[#d6f23a]">&quot;local&quot;</span>
        <span className="text-[#8f8c83]">: </span>
        <span className="text-[#bcd4ff] font-semibold">true</span>
      </p>
      <p className="text-[#8f8c83]">{"}"}</p>
      <p className="mt-3 text-[#a8ecd0]">✓ valid json</p>
    </div>
  );
}

const POLAROIDS = [
  {
    id: "p-compress",
    caption: "Shrunk on your device",
    className: "w-[62%] aspect-[4/5] left-0 top-0 -rotate-[4deg] z-10",
    body: <CompressMock />,
  },
  {
    id: "p-json",
    caption: "Repaired, not guessed",
    className: "w-[48%] aspect-[4/5] right-[2%] top-[22%] rotate-[3deg] z-20",
    body: <JsonMock />,
  },
] as const;

export function IntroCollageSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const { isDesktopFinePointer, reducedMotion } = useMotion();

  const handleEnter = (activeIdx: number) => {
    const list = listRef.current;
    if (!list || !isDesktopFinePointer || reducedMotion) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-interactive-collage-item]"));
    items.forEach((el, idx) => {
      const dir = idx < activeIdx ? -1 : 1;
      gsap.to(el, {
        scale: idx === activeIdx ? 1.04 : 0.96,
        xPercent: idx === activeIdx ? 0 : dir * 4,
        rotation: idx === activeIdx ? 0 : `+=${dir * 2}`,
        zIndex: idx === activeIdx ? 30 : 10 + idx,
        duration: 0.5,
        ease: "power3.out",
        overwrite: true,
      });
    });
  };

  const handleLeaveAll = () => {
    const list = listRef.current;
    if (!list || !isDesktopFinePointer || reducedMotion) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-interactive-collage-item]"));
    gsap.to(items, {
      scale: 1,
      xPercent: 0,
      clearProps: "rotate,rotation,zIndex",
      duration: 0.55,
      ease: "power3.out",
      overwrite: true,
    });
  };

  return (
    <section className="section_intro padding-global py-24 md:py-36">
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-10 items-center">
        {/* Left: polaroid collage of tool "screenshots" */}
        <div
          ref={listRef}
          data-interactive-collage-list=""
          onMouseLeave={handleLeaveAll}
          className="relative w-full max-w-[34rem] mx-auto aspect-[1/0.95]"
        >
          {POLAROIDS.map((p, idx) => (
            <figure
              key={p.id}
              data-interactive-collage-item=""
              onMouseEnter={() => handleEnter(idx)}
              className={`absolute bg-white p-3 pb-10 shadow-[0_30px_60px_-30px_rgba(15,15,15,0.45)] ${p.className}`}
            >
              {p.body}
              <figcaption className="absolute left-0 right-0 bottom-2.5 text-center font-[family-name:var(--font-alt)] text-lg text-[var(--swatch-ink)]">
                {p.caption}
              </figcaption>
            </figure>
          ))}

          {/* Sticker */}
          <span
            aria-hidden="true"
            className="absolute z-40 left-[44%] top-[6%] rotate-[-10deg] bg-[var(--swatch-coral)] text-white px-3 py-2 label-caps !text-[1.05rem] !font-black leading-[0.9] text-center"
          >
            0 KB
            <br />
            uploaded
          </span>
        </div>

        {/* Right: centred editorial copy */}
        <div className="text-center flex flex-col items-center">
          <ScrollReveal mode="element">
            <p className="eyebrow-m mb-4">Why we built this</p>
          </ScrollReveal>
          <ScrollReveal mode="chars">
            <h2 className="heading-l text-[var(--theme-heading)]">
              Provable trust,
              <br />
              <span className="heading-alt">not slogans</span>
            </h2>
          </ScrollReveal>
          <ScrollReveal mode="element">
            <p className="mt-6 max-w-sm mx-auto text-[0.95rem] leading-relaxed text-[var(--theme-text-muted)]">
              Most free tool sites upload your files or quietly guess. Ours run inside your
              browser and tell you which numbers are Exact, Estimated or Heuristic.
            </p>
            <div className="mt-7 flex justify-center">
              <ChipButton href="/guides/verify-local-processing">Verify zero uploads</ChipButton>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
