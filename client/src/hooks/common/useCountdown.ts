import { useEffect, useState } from 'react';

const secondsUntil = (targetTime: number | null) =>
  targetTime ? Math.max(0, Math.ceil((targetTime - Date.now()) / 1000)) : 0;

// Seconds left until a moment; 0 once it has passed. Restart it by passing a new target.
export const useCountdown = (targetTime: number | null) => {
  const [remaining, setRemaining] = useState(() => secondsUntil(targetTime));

  useEffect(() => {
    setRemaining(secondsUntil(targetTime));

    if (!targetTime) {
      return;
    }

    const timer = window.setInterval(() => {
      const left = secondsUntil(targetTime);
      setRemaining(left);

      if (left === 0) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetTime]);

  return remaining;
};
