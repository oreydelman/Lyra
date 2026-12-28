import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { PointerEvent } from 'react';

const REST_TURN = -22;
const TURN_RANGE = 24;
const LEAN_RANGE = 14;
const SPRING = { stiffness: 60, damping: 14 };

export const useMarkTilt = () => {
  const isStill = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [REST_TURN - TURN_RANGE / 2, REST_TURN + TURN_RANGE / 2]),
    SPRING
  );
  const rotateX = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [LEAN_RANGE / 2, -LEAN_RANGE / 2]),
    SPRING
  );

  const followPointer = (event: PointerEvent<HTMLElement>) => {
    if (isStill) {
      return;
    }

    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - box.left) / box.width - 0.5);
    pointerY.set((event.clientY - box.top) / box.height - 0.5);
  };

  const releasePointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return { rotateX, rotateY, followPointer, releasePointer };
};
