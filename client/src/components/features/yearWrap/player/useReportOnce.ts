import type { YearWrapStep } from '@lyra/shared';
import { useRef } from 'react';

export type ReportWrapStep = (step: YearWrapStep) => void;

/** Going back or replaying must not count the same viewing twice. */
export const useReportOnce = (reportStep?: ReportWrapStep): ReportWrapStep => {
  const reported = useRef(new Set<YearWrapStep>());

  return step => {
    if (reported.current.has(step)) {
      return;
    }

    reported.current.add(step);
    reportStep?.(step);
  };
};
