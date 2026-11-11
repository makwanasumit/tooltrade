/**
 * Page-reveal signal shared by the route transition and text reveals.
 *
 * While the transition stroke covers the screen, <html data-transition-covering="true"> is set.
 * When the stroke has erased enough of the screen, the overlay dispatches `eth:page-reveal`
 * and headline reveals start — so they play in view instead of under the cover.
 */
export const PAGE_REVEAL_EVENT = "eth:page-reveal";

export function isTransitionCovering(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.dataset.transitionCovering === "true"
  );
}

/** Resolves immediately on a normal load; during a transition, resolves at the reveal point. */
export function whenPageRevealed(maxWaitMs = 4000): Promise<void> {
  if (!isTransitionCovering()) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      window.removeEventListener(PAGE_REVEAL_EVENT, done);
      resolve();
    };
    const timer = window.setTimeout(done, maxWaitMs);
    window.addEventListener(PAGE_REVEAL_EVENT, done);
  });
}
