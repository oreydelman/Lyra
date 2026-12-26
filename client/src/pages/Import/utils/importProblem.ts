import { ImportFailureReason } from '@lyra/shared';

export type ImportProblem =
  | 'pdf'
  | 'oldExcel'
  | 'wrongType'
  | 'tooBig'
  | 'noRows'
  | 'unreadable'
  | 'unknownColumns'
  | 'mixedFormats'
  | 'noConnection'
  | 'unexpected'
  | 'notSaved'
  | 'saveUnconfirmed'
  | 'partlySaved';

export interface FailedRequest {
  response?: { status?: number; data?: { error?: string } };
}

const PROBLEM_BY_REASON: Record<ImportFailureReason, ImportProblem> = {
  wrong_type_pdf: 'pdf',
  wrong_type_xls: 'oldExcel',
  wrong_type_other: 'wrongType',
  too_big: 'tooBig',
  no_rows: 'noRows',
  could_not_read: 'unreadable',
  columns_not_recognized: 'unknownColumns',
  mixed_formats: 'mixedFormats',
  save_failed: 'notSaved',
  unknown: 'unexpected',
};

const FILE_PROBLEMS: ReadonlySet<ImportProblem> = new Set<ImportProblem>([
  'pdf',
  'oldExcel',
  'wrongType',
  'tooBig',
  'noRows',
  'unreadable',
  'unknownColumns',
  'mixedFormats',
]);

export const isFileProblem = (problem: ImportProblem): boolean => FILE_PROBLEMS.has(problem);

export const problemForReason = (reason: ImportFailureReason): ImportProblem =>
  PROBLEM_BY_REASON[reason];

export const serverMessageOf = (error: unknown): string =>
  (error as FailedRequest | null)?.response?.data?.error ?? '';

const hasServerAnswer = (error: unknown): boolean =>
  Boolean((error as FailedRequest | null)?.response);

export const problemForFailedPreview = (
  error: unknown,
  reason: ImportFailureReason
): ImportProblem => (hasServerAnswer(error) ? problemForReason(reason) : 'noConnection');

// Only a 4xx answer proves that nothing was written. After a dropped connection or a server
// error some rows may be in, and saving them again would list them twice.
export const problemForFailedSave = (error: unknown): ImportProblem => {
  const status = (error as FailedRequest | null)?.response?.status ?? 0;

  return status >= 400 && status < 500 ? 'notSaved' : 'saveUnconfirmed';
};
