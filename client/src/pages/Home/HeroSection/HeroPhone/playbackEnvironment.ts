export const COMPACT_VIEWPORT_QUERY = '(max-width: 899.95px)';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const VISIBILITY_THRESHOLDS = Array.from({ length: 21 }, (_, index) => index / 20);

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

export const isCompactViewport = () => window.matchMedia(COMPACT_VIEWPORT_QUERY).matches;

const waitForTwoFrames = (resolve: () => void) => {
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
};

// Starting after `load` keeps the animation from competing with the first paint and LCP.
export const waitForPageLoad = () =>
  new Promise<void>(resolve => {
    if (document.readyState === 'complete') {
      waitForTwoFrames(resolve);

      return;
    }

    window.addEventListener('load', () => waitForTwoFrames(resolve), { once: true });
  });

// A hero taller than the viewport can never reach a 60% intersection ratio, so the share is
// measured against whichever is shorter: the element or the viewport.
const getVisibleShare = (entry: IntersectionObserverEntry) => {
  const visibleHeight = entry.intersectionRect.height;
  const reachableHeight = Math.min(entry.boundingClientRect.height, window.innerHeight);

  return reachableHeight > 0 ? visibleHeight / reachableHeight : 0;
};

// Calls `onEnter` the first time the element is visible enough, and again each time it comes back
// after leaving the screen completely, so a small scroll does not restart it.
export const observeEachEntrance = (element: Element, share: number, onEnter: () => void) => {
  let isAway = true;
  const observer = new IntersectionObserver(
    entries => {
      const entry = entries[entries.length - 1];

      if (!entry.isIntersecting) {
        isAway = true;

        return;
      }

      if (isAway && getVisibleShare(entry) >= share) {
        isAway = false;
        onEnter();
      }
    },
    { threshold: VISIBILITY_THRESHOLDS },
  );
  observer.observe(element);

  return () => observer.disconnect();
};
