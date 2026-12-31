import { collapseClasses } from '@mui/material';
import { useLayoutEffect, useRef, useState } from 'react';

// How tall the content is while every row in it is closed. Opening a row doesn't change the answer.
export const useClosedHeight = () => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [closedHeight, setClosedHeight] = useState<number>();

  useLayoutEffect(() => {
    const content = contentRef.current;

    if (!content) {
      return undefined;
    }

    const measureWhenClosed = () => {
      const hasOpenRow = !!content.querySelector(`.${collapseClasses.root}`);

      if (!hasOpenRow) {
        // Rounded up, so a fraction of a pixel never adds a scrollbar to a list that fits.
        setClosedHeight(Math.ceil(content.getBoundingClientRect().height));
      }
    };

    const observer = new ResizeObserver(measureWhenClosed);

    observer.observe(content);

    return () => observer.disconnect();
  }, []);

  return { contentRef, closedHeight };
};
