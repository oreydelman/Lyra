import { getWrapSeason, ReadyWrap } from '@lyra/shared';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

import type { YearScene } from '@/components/features/yearWrap/scene/createYearScene';
import type { SceneName } from '@/components/features/yearWrap/scene/layouts';
import { getStepScene, WrapStep } from '@/components/features/yearWrap/steps';
import { getIsraelToday } from '@/utils/israelToday';

const READING_MS = 2200;
const YEAR_BEFORE_NEXT_MS = 2600;
const FIREWORKS_AFTER_MS = 1100;

/** Which picture a step shows, including the ones that change by themselves. */
export const useStepScene = (step: WrapStep, scene: YearScene | null, wrap: ReadyWrap) => {
  const isStill = useReducedMotion() ?? false;
  const [hasRead, setHasRead] = useState(isStill);
  const [isNextYear, setIsNextYear] = useState(false);
  const { year, isOpen } = getWrapSeason(getIsraelToday());
  const isSeason = isOpen && wrap.period.year === year;
  const isSummary = step.kind === 'summary';

  useEffect(() => {
    if (!scene || hasRead) {
      return;
    }

    const timer = setTimeout(() => setHasRead(true), READING_MS);

    return () => clearTimeout(timer);
  }, [scene, hasRead]);

  useEffect(() => {
    if (!isSummary || !isSeason) {
      return;
    }

    const timer = setTimeout(() => setIsNextYear(true), isStill ? 0 : YEAR_BEFORE_NEXT_MS);

    return () => {
      clearTimeout(timer);
      setIsNextYear(false);
    };
  }, [isSummary, isSeason, isStill]);

  const view = toView(step, hasRead, isNextYear);
  const isFestive = isSeason && (view === 'title' || view === 'nextTitle');

  useEffect(() => {
    if (!isFestive || (isSummary && !isNextYear)) {
      return;
    }

    const timer = setTimeout(() => scene?.celebrate(), FIREWORKS_AFTER_MS);

    return () => clearTimeout(timer);
  }, [scene, isFestive, isSummary, isNextYear]);

  return view;
};

const toView = (step: WrapStep, hasRead: boolean, isNextYear: boolean): SceneName => {
  if (step.kind === 'intro' && !hasRead) {
    return 'reading';
  }

  return step.kind === 'summary' && isNextYear ? 'nextTitle' : getStepScene(step);
};
