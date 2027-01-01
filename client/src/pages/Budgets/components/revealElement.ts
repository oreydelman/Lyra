export const revealElement = (element: HTMLElement | null) => {
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  element?.scrollIntoView({ block: 'nearest', behavior: isCalm ? 'auto' : 'smooth' });
};
