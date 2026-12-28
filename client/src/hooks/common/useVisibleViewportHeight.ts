import { useEffect, useState } from 'react';

// The height not covered by the on-screen keyboard, so a bottom button can stay above it on phones
// whose browser does not resize the page for the keyboard (iOS Safari).
export const useVisibleViewportHeight = () => {
  const [height, setHeight] = useState<number | null>(() => window.visualViewport?.height ?? null);

  useEffect(() => {
    const viewport = window.visualViewport;

    if (!viewport) {
      return;
    }

    const updateHeight = () => setHeight(viewport.height);
    viewport.addEventListener('resize', updateHeight);

    return () => viewport.removeEventListener('resize', updateHeight);
  }, []);

  return height;
};
