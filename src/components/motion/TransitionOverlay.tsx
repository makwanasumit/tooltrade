"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { PAGE_REVEAL_EVENT } from "./pageReveal";

interface TransitionDetail {
  phase: "leave";
  href: string;
  onMidpoint: () => void;
  onComplete: () => void;
}

/**
 * Marker-scribble route transition.
 *
 * A single very thick stroke scribbles back and forth across the screen (our own path:
 * four wavy passes whose turns happen off-screen), so at 30% stroke width it covers
 * the viewport completely.
 *
 * Leave:  stroke draws 0% → 85% while it thickens 5% → 30%  (≈1s, power1.inOut)
 * Swap:   route changes under full cover
 * Enter:  stroke is erased from its start (top) to its end (bottom) while it thins
 *         back to 5% (1.25s, power1.inOut); headline reveals fire 0.4s in.
 */
const SCRIBBLE_PATH =
  "M -80 110 C 300 20, 700 200, 1080 100 C 1260 60, 1260 330, 1080 380 C 700 480, 300 300, -80 400 C -260 450, -260 660, -80 640 C 300 600, 700 760, 1080 650 C 1260 610, 1260 880, 1080 900 C 700 960, 300 820, -80 920";

const ROUTE_WAIT_MS = 4000;

export function TransitionOverlay() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pathname = usePathname();
  const routeWaiter = useRef<{ target: string; resolve: () => void } | null>(null);

  // Resolve the pending "new route rendered" promise once the pathname reaches the target.
  useEffect(() => {
    const waiter = routeWaiter.current;
    if (waiter && pathname === waiter.target.split(/[?#]/)[0]) {
      routeWaiter.current = null;
      // two frames: let the new page commit and paint under the cover
      requestAnimationFrame(() => requestAnimationFrame(waiter.resolve));
    }
  }, [pathname]);

  useEffect(() => {
    const html = document.documentElement;

    const handleTransition = (ev: Event) => {
      const detail = (ev as CustomEvent<TransitionDetail>).detail;
      const wrap = wrapRef.current;
      const path = pathRef.current;
      if (!wrap || !path || !detail) {
        detail?.onMidpoint?.();
        detail?.onComplete?.();
        return;
      }

      const waitForRoute = () =>
        new Promise<void>((resolve) => {
          const timer = window.setTimeout(() => {
            routeWaiter.current = null;
            resolve();
          }, ROUTE_WAIT_MS);
          routeWaiter.current = {
            target: detail.href,
            resolve: () => {
              window.clearTimeout(timer);
              resolve();
            },
          };
        });

      wrap.setAttribute("data-transition-active", "true");
      html.dataset.transitionCovering = "true";

      // ---- Leave: scribble over the current page
      const leave = gsap.timeline();
      leave
        .set(path, { strokeWidth: "5%", drawSVG: "0% 0%" }, 0)
        .to(path, { drawSVG: "0% 85%", duration: 1, ease: "power1.inOut" }, 0)
        .to(path, { strokeWidth: "30%", duration: 0.75, ease: "power1.inOut" }, 0.25);

      leave.eventCallback("onComplete", () => {
        gsap.set(path, { drawSVG: "0% 100%" });
        const routeReady = waitForRoute();
        detail.onMidpoint();

        void routeReady.then(() => {
          // ---- Enter: erase from the start of the stroke to its end
          gsap
            .timeline({
              onComplete: () => {
                wrap.removeAttribute("data-transition-active");
                gsap.set(path, { drawSVG: "0% 0%", strokeWidth: "5%" });
                detail.onComplete();
              },
            })
            .to(path, { drawSVG: "100% 100%", strokeWidth: "5%", duration: 1.25, ease: "power1.inOut" }, 0)
            .call(
              () => {
                delete html.dataset.transitionCovering;
                window.dispatchEvent(new CustomEvent(PAGE_REVEAL_EVENT));
              },
              undefined,
              0.4,
            );
        });
      });
    };

    window.addEventListener("eth:route-transition", handleTransition);
    return () => window.removeEventListener("eth:route-transition", handleTransition);
  }, []);

  return (
    <div ref={wrapRef} data-transition-wrap="" className="transition" aria-hidden="true">
      <svg
        className="transition__svg"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          ref={pathRef}
          d={SCRIBBLE_PATH}
          stroke="currentColor"
          strokeWidth="0"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
