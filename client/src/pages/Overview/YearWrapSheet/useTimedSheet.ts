import { useEffect, useState } from 'react';

type Stage = 'waiting' | 'open' | 'closed';

export const DROPS_AFTER_MS = 900;
export const STAYS_MS = 7000;

/** Drops the sheet once and takes it back up, but never while someone is pointing at it. */
export const useTimedSheet = (isDue: boolean, reportShown: () => void) => {
  const [stage, setStage] = useState<Stage>('waiting');
  const [isHeld, setIsHeld] = useState(false);

  useEffect(() => {
    if (!isDue || stage !== 'waiting') {
      return;
    }

    const timer = setTimeout(() => {
      setStage('open');
      reportShown();
    }, DROPS_AFTER_MS);

    return () => clearTimeout(timer);
  }, [isDue, stage, reportShown]);

  useEffect(() => {
    if (stage !== 'open' || isHeld) {
      return;
    }

    const timer = setTimeout(() => setStage('closed'), STAYS_MS);

    return () => clearTimeout(timer);
  }, [stage, isHeld]);

  return { isOpen: stage === 'open', close: () => setStage('closed'), setIsHeld };
};
