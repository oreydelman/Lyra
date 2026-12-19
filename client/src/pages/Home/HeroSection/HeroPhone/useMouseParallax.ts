import { useSpring } from 'framer-motion';
import { type RefObject, useEffect } from 'react';

import {
  canFollowPointer,
  COMPACT_VIEWPORT_QUERY,
} from '@/pages/Home/HeroSection/HeroPhone/playbackEnvironment';

const MAX_TILT_DEG = 4;
const PARALLAX_SPRING = { stiffness: 60, damping: 18, mass: 0.8 };

const clampUnit = (value: number) => Math.min(1, Math.max(-1, value));

const useMouseParallax = (targetRef: RefObject<HTMLElement | null>) => {
  const rotateX = useSpring(0, PARALLAX_SPRING);
  const rotateY = useSpring(0, PARALLAX_SPRING);

  useEffect(() => {
    if (!canFollowPointer()) {
      return;
    }

    const compactQuery = window.matchMedia(COMPACT_VIEWPORT_QUERY);

    const tiltTowardPointer = (event: PointerEvent) => {
      const target = targetRef.current;

      if (!target || compactQuery.matches) {
        rotateX.set(0);
        rotateY.set(0);

        return;
      }

      const rect = target.getBoundingClientRect();
      const offsetX = clampUnit((event.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2));
      const offsetY = clampUnit((event.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2));
      rotateY.set(offsetX * MAX_TILT_DEG);
      rotateX.set(-offsetY * MAX_TILT_DEG);
    };

    window.addEventListener('pointermove', tiltTowardPointer, { passive: true });

    return () => window.removeEventListener('pointermove', tiltTowardPointer);
  }, [rotateX, rotateY, targetRef]);

  return { rotateX, rotateY };
};

export default useMouseParallax;
