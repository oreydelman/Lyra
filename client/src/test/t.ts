import i18n from '@/i18n';

/** The app's real Hebrew copy by key, so tests follow copy edits instead of breaking on them. */
export const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { lng: 'he', ...options });
