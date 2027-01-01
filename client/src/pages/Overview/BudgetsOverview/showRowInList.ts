// Scrolls the list only, never the page. A row taller than the list is shown from its start.
export const showRowInList = (row: HTMLElement, list: HTMLElement) => {
  const rowBox = row.getBoundingClientRect();
  const listBox = list.getBoundingClientRect();
  const hiddenBelow = rowBox.bottom - listBox.bottom;
  const roomAbove = rowBox.top - listBox.top;

  if (hiddenBelow <= 0) {
    return;
  }

  const isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  list.scrollBy({
    top: Math.min(hiddenBelow, roomAbove),
    behavior: isMotionReduced ? 'auto' : 'smooth',
  });
};
