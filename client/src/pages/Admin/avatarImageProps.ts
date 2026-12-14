// Google throttles profile pictures when a long list asks for all of them at once,
// so each one loads only when its row scrolls into view.
export const LAZY_AVATAR_SLOT_PROPS = {
  img: { loading: 'lazy', referrerPolicy: 'no-referrer' },
} as const;
