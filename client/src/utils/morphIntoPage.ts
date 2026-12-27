const WAIT_FOR_PAGE_MS = 300;
const CONTENT_FADE = { easing: 'ease', fill: 'both' } as const;
const FADE_OUT_MS = 110;
const FADE_IN_MS = 180;

interface MorphOptions {
  id: string;
  changePage: () => void;
}

export const getMorphProps = (id: string) => ({ 'data-morph-id': id });
export const getMorphPartProps = (part: string) => ({ 'data-morph-part': part });

export const morphIntoPage = ({ id, changePage }: MorphOptions) => {
  const from = findMorphElement(id);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!from || prefersReducedMotion || !document.startViewTransition) {
    changePage();

    return;
  }

  let to: HTMLElement | null = null;
  nameParts(from);
  const clearBarNames = nameAppBars();

  const transition = document.startViewTransition(async () => {
    changePage();
    to = await waitForReplacement(id, from);
    clearNames(from);

    if (to) {
      nameParts(to);
    }
  });

  void transition.ready.then(fadeContentInTurn, () => {});
  void transition.finished.finally(() => {
    clearBarNames();

    if (to) {
      clearNames(to);
    }
  });
};

const fadeContentInTurn = () => {
  const root = document.documentElement;

  root.animate(
    { opacity: [1, 0] },
    { ...CONTENT_FADE, duration: FADE_OUT_MS, pseudoElement: '::view-transition-old(morph)' }
  );
  root.animate(
    { opacity: [0, 1] },
    {
      ...CONTENT_FADE,
      duration: FADE_IN_MS,
      delay: FADE_OUT_MS / 2,
      pseudoElement: '::view-transition-new(morph)',
    }
  );
};

// Named elements are drawn above the page, so without names of their own the bars would be covered.
const nameAppBars = () => {
  const bars = [...document.querySelectorAll<HTMLElement>('header, nav')].filter(
    bar => !bar.parentElement?.closest('header, nav')
  );

  bars.forEach((bar, index) => {
    bar.style.viewTransitionName = `app-bar-${index}`;
  });

  return () =>
    bars.forEach(bar => {
      bar.style.viewTransitionName = '';
    });
};

const findMorphElement = (id: string) =>
  document.querySelector<HTMLElement>(`[data-morph-id="${CSS.escape(id)}"]`);

const getNamedElements = (root: HTMLElement): [HTMLElement, string][] => [
  [root, 'morph'],
  ...[...root.querySelectorAll<HTMLElement>('[data-morph-part]')].map(
    (part): [HTMLElement, string] => [part, `morph-${part.dataset.morphPart}`]
  ),
];

const nameParts = (root: HTMLElement) =>
  getNamedElements(root).forEach(([element, name]) => {
    element.style.viewTransitionName = name;
  });

const clearNames = (root: HTMLElement) =>
  getNamedElements(root).forEach(([element]) => {
    element.style.viewTransitionName = '';
  });

const waitForReplacement = (id: string, previous: HTMLElement) =>
  new Promise<HTMLElement | null>(resolve => {
    const finish = () => {
      const element = findMorphElement(id);

      observer.disconnect();
      clearTimeout(timer);
      resolve(element === previous ? null : element);
    };
    const observer = new MutationObserver(() => {
      const element = findMorphElement(id);

      if (element && element !== previous) {
        finish();
      }
    });
    const timer = setTimeout(finish, WAIT_FOR_PAGE_MS);

    observer.observe(document.body, { childList: true, subtree: true });
  });
