import { z } from 'zod';

export const YEAR_WRAP_ENTRIES = ['bell', 'banner', 'profile'] as const;
export type YearWrapEntry = (typeof YEAR_WRAP_ENTRIES)[number];

export const YEAR_WRAP_STEPS = ['opened', 'finished', 'picture_taken'] as const;
export type YearWrapStep = (typeof YEAR_WRAP_STEPS)[number];

export const YearWrapStepSchema = z.object({
  step: z.enum(YEAR_WRAP_STEPS),
  entry: z.enum(YEAR_WRAP_ENTRIES),
});
export type YearWrapStepDTO = z.infer<typeof YearWrapStepSchema>;

export const PUBLIC_WRAP_STEPS = [
  'page_viewed_guest',
  'page_viewed_user',
  'example_opened',
  'file_failed',
  'file_too_small',
  'wrap_opened',
  'wrap_finished',
  'picture_taken',
  'signed_up',
  'logged_in',
] as const;
export type PublicWrapStep = (typeof PUBLIC_WRAP_STEPS)[number];

export const PublicWrapStepSchema = z.object({
  step: z.enum(PUBLIC_WRAP_STEPS),
});
export type PublicWrapStepDTO = z.infer<typeof PublicWrapStepSchema>;
