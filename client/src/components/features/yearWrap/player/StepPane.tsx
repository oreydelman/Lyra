import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { CSSProperties, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { getPaneStyle, getWordsStyle } from '@/components/features/yearWrap/styles';
import { getMotionStyle } from '@/components/features/yearWrap/text/styles';

interface StepPaneProps {
  children: ReactNode;
  isLeaving: boolean;
  isGoingBack: boolean;
  /** Told how tall the words are, so the picture can move out of their way. */
  setWordsHeight: (height: number) => void;
}

/** The words of one screen. Two are here for a moment while one takes the place of the other. */
const StepPane = ({ children, isLeaving, isGoingBack, setWordsHeight }: StepPaneProps) => {
  const wordsRef = useRef<HTMLDivElement>(null);
  const [hasArrived, setHasArrived] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  useLayoutEffect(() => {
    wordsRef.current?.querySelectorAll<HTMLElement>('[data-piece]').forEach((piece, index) => {
      piece.style.setProperty('--order', String(index));
    });
  }, []);

  // The first frame paints the pieces where they start from, otherwise nothing would move.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setHasArrived(true));

    return () => cancelAnimationFrame(frame);
  }, []);

  // When an answer removes the button that had focus, the keyboard is left outside the dialog and
  // the arrow keys would do nothing.
  useEffect(() => {
    const words = wordsRef.current;

    if (words && !isLeaving && !words.closest('[role="dialog"]')?.contains(getFocused())) {
      words.focus({ preventScroll: true });
    }
  }, [isLeaving]);

  useEffect(() => {
    const words = wordsRef.current;

    if (!words || isLeaving || typeof ResizeObserver === 'undefined') {
      return;
    }

    const watching = new ResizeObserver(() => {
      setWordsHeight(words.offsetHeight);
      setIsScrolling(words.offsetHeight > (words.parentElement?.clientHeight ?? Infinity));
    });
    watching.observe(words);

    return () => watching.disconnect();
  }, [isLeaving, setWordsHeight]);

  const state = isLeaving ? 'leaving' : hasArrived ? 'on' : 'waiting';
  const way = isGoingBack === isLeaving ? 1 : -1;

  return (
    <ScrollableColumn sx={getPaneStyle(isScrolling)} inert={isLeaving} aria-hidden={isLeaving}>
      <Column
        ref={wordsRef}
        tabIndex={-1}
        data-words
        data-state={state}
        sx={[getWordsStyle(), getMotionStyle()].flat()}
        style={{ '--way': way, '--lead': '0.6s' } as CSSProperties}
      >
        {children}
      </Column>
    </ScrollableColumn>
  );
};

/** An element that is on its way out no longer counts. */
const getFocused = () => {
  const focused = document.activeElement;

  return focused?.closest('[inert]') ? null : focused;
};

export default StepPane;
