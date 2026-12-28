export const SHOW_AFTER_MS = 300;
export const SHOW_AT_LEAST_MS = 500;

// Most files are read at once, so a loader is only worth showing when it can be seen.
export const startReadingIndicator = (show: () => void) => {
  let shownAt: number | null = null;

  const timer = setTimeout(() => {
    shownAt = Date.now();
    show();
  }, SHOW_AFTER_MS);

  return async () => {
    clearTimeout(timer);

    if (shownAt === null) {
      return;
    }

    const remaining = SHOW_AT_LEAST_MS - (Date.now() - shownAt);
    await new Promise(resolve => setTimeout(resolve, Math.max(0, remaining)));
  };
};
