// For content that has just opened and may have ended up below the visible part of the screen.
export const scrollIntoViewIfHidden = (element: HTMLElement) => {
  const isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  element.scrollIntoView({ block: 'nearest', behavior: isMotionReduced ? 'auto' : 'smooth' });
};
