import {
  PUBLIC_WRAP_STEPS,
  PublicWrapStep,
  YEAR_WRAP_ENTRIES,
  YEAR_WRAP_STEPS,
  YearWrapEntry,
  YearWrapStep,
} from '@lyra/shared';

import * as analyticsEventRepository from '../repositories/analyticsEventRepository';
import { SubjectCountRow } from '../repositories/analyticsEventRepository';

const DAY_MS = 24 * 60 * 60 * 1000;
// Long enough for the whole season, December 20 to the end of January.
const REPORT_DAYS = 60;

export interface YearWrapStepCount {
  step: YearWrapStep;
  entry: YearWrapEntry;
  events: number;
  people: number;
}

export interface PublicWrapStepCount {
  step: PublicWrapStep;
  events: number;
}

export interface YearWrapReport {
  days: number;
  inApp: YearWrapStepCount[];
  publicPage: PublicWrapStepCount[];
}

export const getYearWrapReport = async (now: Date = new Date()): Promise<YearWrapReport> => {
  const since = new Date(now.getTime() - REPORT_DAYS * DAY_MS);
  const [publicRows, ...stepRows] = await Promise.all([
    analyticsEventRepository.countBySubjectSince('year_wrap_public', since),
    ...YEAR_WRAP_STEPS.map(step =>
      analyticsEventRepository.countBySubjectSince(`year_wrap_${step}`, since)
    ),
  ]);

  return {
    days: REPORT_DAYS,
    inApp: YEAR_WRAP_STEPS.flatMap((step, index) =>
      YEAR_WRAP_ENTRIES.map(entry => ({ step, entry, ...countFor(stepRows[index], entry) }))
    ),
    publicPage: PUBLIC_WRAP_STEPS.map(step => ({
      step,
      events: countFor(publicRows, step).events,
    })),
  };
};

const countFor = (rows: SubjectCountRow[], subject: string) => {
  const row = rows.find(({ subjectId }) => subjectId === subject);

  return { events: row?.events ?? 0, people: row?.userIds.filter(Boolean).length ?? 0 };
};
