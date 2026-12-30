import { getWrapSeason } from '@lyra/shared';
import { useEffect, useState } from 'react';

import type { YearScene } from '@/components/features/yearWrap/scene/createYearScene';
import type { SceneName } from '@/components/features/yearWrap/scene/layouts';
import { getIsraelToday } from '@/utils/israelToday';

interface Act {
  view: SceneName;
  lasts: number;
}

const ACTS: Act[] = [
  { view: 'ribbon', lasts: 4200 },
  { view: 'timeline', lasts: 4600 },
  { view: 'months', lasts: 3600 },
  { view: 'title', lasts: 2600 },
];
const NEW_YEAR: Act = { view: 'nextTitle', lasts: 4200 };
const FIREWORKS_AFTER_MS = 500;

/** Shows off the wrap on the upload page, one picture after another. */
export const useDemoLoop = (scene: YearScene | null, isMoving: boolean): SceneName => {
  const [at, setAt] = useState(0);
  const acts = getWrapSeason(getIsraelToday()).isOpen ? [...ACTS, NEW_YEAR] : ACTS;
  const { view, lasts } = acts[at];
  const next = (at + 1) % acts.length;

  useEffect(() => {
    scene?.setPaused(!isMoving);

    if (!scene || !isMoving) {
      return;
    }

    const turning = setTimeout(() => setAt(next), lasts);
    const celebrating =
      view === NEW_YEAR.view ? setTimeout(scene.celebrate, FIREWORKS_AFTER_MS) : undefined;

    return () => {
      clearTimeout(turning);
      clearTimeout(celebrating);
    };
  }, [scene, isMoving, view, lasts, next]);

  return view;
};
