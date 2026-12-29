import { animate } from 'framer-motion';
import { useEffect, useState } from 'react';

const COUNT_SECONDS = 1.6;

/** A whole number that climbs from zero to `end` once, when the screen appears. */
export const useCountUp = (end: number, isStill: boolean): number => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isStill) {
      return;
    }

    const climb = animate(0, end, {
      duration: COUNT_SECONDS,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: value => setCount(Math.round(value)),
    });

    return () => climb.stop();
  }, [end, isStill]);

  return isStill ? end : count;
};
