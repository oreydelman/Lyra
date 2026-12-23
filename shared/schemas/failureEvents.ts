import { z } from 'zod';

export const IMPORT_FAILURE_REASONS = [
  'wrong_type_pdf',
  'wrong_type_xls',
  'wrong_type_other',
  'too_big',
  'columns_not_recognized',
  'mixed_formats',
  'no_rows',
  'could_not_read',
  'save_failed',
  'unknown',
] as const;
export type ImportFailureReason = (typeof IMPORT_FAILURE_REASONS)[number];

export const FIRST_TRANSACTION_ENTRIES = ['transaction_form', 'import_page'] as const;
export type FirstTransactionEntry = (typeof FIRST_TRANSACTION_ENTRIES)[number];

export const CRASH_PAGE_MAX_LENGTH = 100;
export const CRASH_DESCRIPTION_MAX_LENGTH = 150;

export const ImportFailedSchema = z.object({
  reason: z.enum(IMPORT_FAILURE_REASONS),
});
export type ImportFailedDTO = z.infer<typeof ImportFailedSchema>;

export const FirstTransactionStartedSchema = z.object({
  entry: z.enum(FIRST_TRANSACTION_ENTRIES),
});
export type FirstTransactionStartedDTO = z.infer<typeof FirstTransactionStartedSchema>;

// Lengths are a little looser than the cut sizes; the server cleans and cuts again either way.
export const AppCrashedSchema = z.object({
  page: z.string().max(CRASH_PAGE_MAX_LENGTH * 2),
  description: z.string().max(CRASH_DESCRIPTION_MAX_LENGTH * 4),
});
export type AppCrashedDTO = z.infer<typeof AppCrashedSchema>;
