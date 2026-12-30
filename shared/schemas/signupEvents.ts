import { z } from 'zod';

export const SIGNUP_STEPS = [
  'signup_viewed',
  'google_chosen',
  'email_chosen',
  'code_sent',
  'signed_up',
  'login_viewed',
  'logged_in',
] as const;
export type SignupStep = (typeof SIGNUP_STEPS)[number];

export const SIGNUP_SOURCES = [
  'home',
  'blog',
  'calculators',
  'year-wrap',
  'invitation',
  'other',
] as const;
export type SignupSource = (typeof SIGNUP_SOURCES)[number];

export const SIGNUP_CHANNELS = [
  'facebook',
  'instagram',
  'whatsapp',
  'google',
  'other',
  'unknown',
] as const;
export type SignupChannel = (typeof SIGNUP_CHANNELS)[number];

export const SignupStepSchema = z.object({
  step: z.enum(SIGNUP_STEPS),
  source: z.enum(SIGNUP_SOURCES),
  channel: z.enum(SIGNUP_CHANNELS),
});
export type SignupStepDTO = z.infer<typeof SignupStepSchema>;
