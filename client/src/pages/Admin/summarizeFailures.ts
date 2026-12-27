import { TFunction } from 'i18next';

import { FailureCountDto, FailureReportDto } from '@/types/Admin';

const countEvents = (rows: FailureCountDto[]) => rows.reduce((sum, row) => sum + row.events, 0);

export const hasNothingFailed = (report: FailureReportDto) =>
  report.importFailures.length === 0 &&
  report.crashes.length === 0 &&
  report.firstTransaction.neverSavedPeople === 0;

export const summarizeFailures = (t: TFunction<'admin'>, report: FailureReportDto) => {
  if (hasNothingFailed(report)) {
    return t('failures.summary.none');
  }

  const counts = [
    { key: 'imports', count: countEvents(report.importFailures) },
    { key: 'crashes', count: countEvents(report.crashes) },
    { key: 'neverSaved', count: report.firstTransaction.neverSavedPeople },
  ] as const;

  return counts
    .filter(({ count }) => count > 0)
    .map(({ key, count }) => t(`failures.summary.${key}`, { count }))
    .join(', ');
};
