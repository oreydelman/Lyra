const BASELINE_EXCLUDED_EMAILS = ['lyra.il.app@gmail.com'];

const ANALYTICS_EXCLUDED_EMAILS = new Set(
  [...BASELINE_EXCLUDED_EMAILS, ...(import.meta.env.VITE_EXCLUDE_EMAILS ?? '').split(',')]
    .map((email: string) => email.trim().toLowerCase())
    .filter(Boolean)
);

export const isExcludedEmail = (email: string | undefined) =>
  !!email && ANALYTICS_EXCLUDED_EMAILS.has(email.toLowerCase());
