"use client";

import { AVAILABLE_TOOL_COUNT } from "@/lib/tools/registry";
import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { DrawLine } from "@/components/motion/DrawLine";
import { BoxButton } from "@/components/ui/BoxButton";
import { ChipButton } from "@/components/ui/ChipButton";
import { useMotion } from "@/components/motion/MotionProvider";

const NAV_LINKS = [
  { href: "/tools", label: "Tools" },
  { href: "/categories/ai-prep-tools", label: "AI Prep" },
  { href: "/guides", label: "Guides" },
  { href: "/accuracy", label: "Accuracy" },
  { href: "/about", label: "About" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const lineTopRef = useRef<HTMLSpanElement>(null);
  const lineBotRef = useRef<HTMLSpanElement>(null);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;
  const setMenuOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setMenuOpenPath((prevPath) => {
      const wasOpen = prevPath === pathname;
      const shouldOpen = typeof next === "function" ? next(wasOpen) : next;
      return shouldOpen ? pathname : null;
    });
  };
  const [darkActive, setDarkActive] = useState(false);
  const { pauseScroll, resumeScroll, reducedMotion } = useMotion();

  // Dynamic Nav Theme Auto-Switch based on [data-nav-theme="dark"] sections
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    const navEl = navRef.current;

    const timer = setTimeout(() => {
      const navHeight = navEl?.offsetHeight || 72;
      const darkSections = document.querySelectorAll<HTMLElement>('[data-nav-theme="dark"]');
      const initialActive = Array.from(darkSections).some((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top <= navHeight && rect.bottom >= navHeight;
      });
      setDarkActive(initialActive);

      darkSections.forEach((section) => {
        const st = ScrollTrigger.create({
          trigger: section,
          start: `top ${navHeight}px`,
          end: `bottom ${navHeight}px`,
          onToggle: (self) => {
            if (self.isActive) {
              setDarkActive(true);
            } else {
              const anyActive = Array.from(darkSections).some((el) => {
                const rect = el.getBoundingClientRect();
                return rect.top <= navHeight && rect.bottom >= navHeight;
              });
              setDarkActive(anyActive);
            }
          },
        });
        triggers.push(st);
      });
    }, 80);

    return () => {
      clearTimeout(timer);
      triggers.forEach((t) => t.kill());
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      resumeScroll();
    } else {
      pauseScroll();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpenPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, pauseScroll, resumeScroll]);

  // Animate mobile menu drawer & two-bar toggle (power3.inOut, 0.6s)
  useEffect(() => {
    const panel = menuPanelRef.current;
    const topBar = lineTopRef.current;
    const botBar = lineBotRef.current;
    if (!panel || !topBar || !botBar) return;

    if (reducedMotion) {
      panel.style.display = menuOpen ? "block" : "none";
      return;
    }

    if (menuOpen) {
      gsap.set(panel, { display: "block" });
      gsap.fromTo(
        panel,
        { clipPath: "inset(0% 0% 100% 0%)", opacity: 0 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 0.6,
          ease: "power3.inOut",
          overwrite: true,
        },
      );
      gsap.to(topBar, { y: 4, rotate: 45, duration: 0.35, ease: "power2.out" });
      gsap.to(botBar, { y: -4, rotate: -45, duration: 0.35, ease: "power2.out" });
    } else {
      gsap.to(panel, {
        clipPath: "inset(0% 0% 100% 0%)",
        opacity: 0,
        duration: 0.45,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: () => {
          gsap.set(panel, { display: "none" });
        },
      });
      gsap.to(topBar, { y: 0, rotate: 0, duration: 0.3, ease: "power2.out" });
      gsap.to(botBar, { y: 0, rotate: 0, duration: 0.3, ease: "power2.out" });
    }
  }, [menuOpen, reducedMotion]);

  return (
    <header
      ref={navRef}
      data-nav=""
      data-nav-theme-active={darkActive ? "dark" : undefined}
      className="site-nav fixed top-0 left-0 right-0 z-50 h-[var(--nav-height)] flex items-center"
    >
      <div className="padding-global w-full">
        <div className="relative flex items-center justify-between gap-4">
          {/* Wordmark */}
          <TransitionLink
            href="/"
            className="nav-logo inline-flex items-center gap-2 no-underline"
            aria-label="Everyday Tools Hub home"
          >
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" className="shrink-0">
              <rect x="0" y="0" width="12" height="12" fill="currentColor" />
              <rect x="14" y="0" width="12" height="12" fill="#d6f23a" />
              <rect x="0" y="14" width="12" height="12" fill="#ff4d2e" />
              <rect x="14" y="14" width="12" height="12" fill="currentColor" />
            </svg>
            <span className="label-caps !text-[1.05rem] !font-extrabold leading-[0.85]">
              Everyday
              <br />
              Tools
            </span>
          </TransitionLink>

          {/* Centred white link box */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-5 h-9 px-4 bg-white text-[var(--swatch-ink)]"
          >
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className="label-caps !text-[0.75rem] no-underline text-current"
                >
                  <DrawLine persist active={isActive}>
                    {item.label}
                  </DrawLine>
                </TransitionLink>
              );
            })}
          </nav>

          {/* Right CTA + mobile toggle */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <BoxButton href="/tools">All tools</BoxButton>
            </div>

            <button
              type="button"
              data-nav-toggle=""
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="md:hidden w-9 h-9 bg-white text-[var(--swatch-ink)] flex flex-col items-center justify-center gap-[5px] cursor-pointer"
            >
              <span ref={lineTopRef} className="w-4 h-[2px] bg-current block" />
              <span ref={lineBotRef} className="w-4 h-[2px] bg-current block" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        id="mobile-nav-drawer"
        ref={menuPanelRef}
        style={{ display: "none" }}
        className="md:hidden fixed top-0 left-0 right-0 bottom-0 h-screen bg-[var(--swatch-dark-bg)] text-[var(--swatch-dark-ink)] -z-10 overflow-y-auto"
      >
        <div className="padding-global pt-[calc(var(--nav-height)+2rem)] pb-10 flex flex-col gap-8 min-h-full">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_LINKS.map((item) => (
              <TransitionLink
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="heading-l py-2 no-underline text-inherit"
              >
                {item.label}
              </TransitionLink>
            ))}
          </nav>

          <div>
            <ChipButton href="/tools" tone="volt" onClick={() => setMenuOpen(false)}>
              Open all {AVAILABLE_TOOL_COUNT} tools
            </ChipButton>
          </div>

          <p className="eyebrow-m !text-[var(--swatch-dark-muted)] mt-auto">
            Browser-local tools. No account, zero uploads.
          </p>
        </div>
      </div>
    </header>
  );
}
