export const COMPACT_VIEWPORT_QUERY = '(max-width: 899.95px)';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const VISIBILITY_THRESHOLDS = Array.from({ length: 21 }, (_, index) => index / 20);

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

export const isCompactViewport = () => window.matchMedia(COMPACT_VIEWPORT_QUERY).matches;

export const canFollowPointer = () =>
  window.matchMedia(FINE_POINTER_QUERY).matches && !prefersReducedMotion();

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

export const observeWhenVisible = (element: Element, share: number, onVisible: () => void) => {
  const observer = new IntersectionObserver(
    entries => {
      const isVisibleEnough = entries.some(entry => getVisibleShare(entry) >= share);

      if (isVisibleEnough) {
        observer.disconnect();
        onVisible();
      }
    },
    { threshold: VISIBILITY_THRESHOLDS },
  );
  observer.observe(element);

  return () => observer.disconnect();
};
