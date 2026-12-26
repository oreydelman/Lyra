import { useEffect, useRef, useState } from 'react';

export const useContentHeight = <T extends HTMLElement>() => {
  const contentRef = useRef<T>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const content = contentRef.current;

    if (!content || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(() => setHeight(content.offsetHeight));
    observer.observe(content);

    return () => observer.disconnect();
  }, []);

  return { contentRef, height };
};
