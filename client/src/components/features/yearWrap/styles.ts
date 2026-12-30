import type { SxProps, Theme } from '@mui/material/styles';

export const NUMBER_FONT = '"Nunito", "Heebo", system-ui, sans-serif';

/** Wide enough for the words to stand beside the picture. */
export const BESIDE_QUERY = '(min-width: 800px) and (orientation: landscape)';

export const PICTURE_SIZE = { width: 1080, height: 1920 };

export const WRAP_COLORS = {
  background: '#0a0f16',
  panel: '#171d2a',
  outline: '#333c50',
  title: '#f4f2fa',
  text: '#b1bccc',
  quiet: '#94a3b8',
  accent: '#a78bfa',
  accentText: '#c4b5fd',
  fact: '#ffc978',
  line: '#ffffff2b',
} as const;

const BESIDE = `@media ${BESIDE_QUERY}`;
const FOCUS = { outline: `3px solid ${WRAP_COLORS.accentText}`, outlineOffset: 2 };
const LARGEST_TITLE_REM = 3.1;
const SMALLEST_TITLE_REM = 2;
const TITLE_ROOM_REM = 34;

export const getStageStyle = (): SxProps<Theme> => ({
  position: 'relative',
  overflow: 'hidden',
  width: '100%',
  height: '100dvh',
  color: WRAP_COLORS.text,
  backgroundColor: WRAP_COLORS.background,
  userSelect: 'none',
  WebkitUserSelect: 'none',
});

export const getChromeStyle = (): SxProps<Theme> => ({
  position: 'relative',
  px: 2,
  paddingTop: 'max(12px, env(safe-area-inset-top))',
});

export const getProgressSegmentStyle = (isReached: boolean): SxProps<Theme> => ({
  flex: 1,
  height: 3,
  borderRadius: 2,
  backgroundColor: isReached ? '#e9e2ff' : WRAP_COLORS.line,
  transition: 'background-color 0.3s',
});

export const getPanesStyle = (): SxProps<Theme> => ({
  position: 'relative',
  flex: 1,
  minHeight: 0,
  '&[data-dragged="true"] [data-words]': {
    transform: 'translateX(calc(var(--drag) * 0.35))',
    opacity: 'calc(1 - var(--drag-far))',
    transition: 'none',
  },
});

export const getPaneStyle = (isScrolling: boolean): SxProps<Theme> => ({
  position: 'absolute',
  inset: 0,
  // Not paddingInline: ScrollableColumn sets its own pr, which would win on wide screens.
  pl: 3,
  pr: 3,
  py: 1,
  // Lets a finger run across the strips in any direction, unless the words need to scroll.
  touchAction: isScrolling ? 'pan-y' : 'none',
  [BESIDE]: {
    width: 'min(50%, 530px)',
    insetInlineEnd: 'auto',
    insetInlineStart: 'max(0px, calc(50vw - 720px))',
    pl: 9,
    pr: 2,
  },
});

export const getWordsStyle = (): SxProps<Theme> => ({
  mt: 'auto',
  outline: 'none',
  transition: 'transform 0.5s cubic-bezier(0.2, 1.2, 0.3, 1), opacity 0.3s',
  [BESIDE]: { mb: 'auto' },
});

export const getNavigationStyle = (): SxProps<Theme> => ({
  position: 'relative',
  px: 2,
  paddingTop: 1,
  paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
});

export const getArrowButtonStyle = (): SxProps<Theme> => ({
  width: 52,
  height: 52,
  borderRadius: '16px',
  color: '#cfd6e2',
  backgroundColor: `${WRAP_COLORS.panel}CC`,
  border: `1px solid ${WRAP_COLORS.outline}`,
  '&:hover': { backgroundColor: WRAP_COLORS.panel },
  '&:focus-visible': FOCUS,
});

export const getMainButtonStyle = (): SxProps<Theme> => ({
  minHeight: 60,
  borderRadius: '18px',
  fontSize: '1.2rem',
  fontWeight: 700,
  color: WRAP_COLORS.background,
  backgroundColor: WRAP_COLORS.accent,
  backdropFilter: 'none',
  '&:hover': { backgroundColor: '#b7a1fb' },
  '&:active': { transform: 'scale(0.98)' },
  '&:focus-visible': FOCUS,
  '&.Mui-disabled': {
    color: WRAP_COLORS.background,
    backgroundColor: WRAP_COLORS.accent,
    opacity: 0.45,
  },
});

export const getQuietButtonStyle = (): SxProps<Theme> => ({
  minHeight: 52,
  borderRadius: '14px',
  fontSize: '1.1rem',
  color: WRAP_COLORS.title,
  backgroundColor: WRAP_COLORS.panel,
  border: `1px solid ${WRAP_COLORS.outline}`,
  backdropFilter: 'none',
  '&:hover': { backgroundColor: '#20283a', borderColor: WRAP_COLORS.accent },
  '&:focus-visible': FOCUS,
});

export const getLeadStyle = (): SxProps<Theme> => ({
  color: WRAP_COLORS.accentText,
  fontSize: '1.2rem',
  fontWeight: 600,
  lineHeight: 1.4,
});

export const getBodyStyle = (): SxProps<Theme> => ({
  color: WRAP_COLORS.text,
  fontSize: '1.1rem',
  lineHeight: 1.5,
});

/** Long names shrink to stay on the screen, and the longest ones wrap. */
export const getTitleStyle = (length: number): SxProps<Theme> => {
  const size = Math.min(LARGEST_TITLE_REM, Math.max(SMALLEST_TITLE_REM, TITLE_ROOM_REM / length));

  return {
    fontFamily: NUMBER_FONT,
    fontSize: `min(${size}rem, 18vh)`,
    fontWeight: 800,
    lineHeight: 1.1,
    color: WRAP_COLORS.title,
    overflowWrap: 'anywhere',
    [BESIDE]: { fontSize: `min(${size * 1.25}rem, 16vh)` },
  };
};

export const getCountStyle = (): SxProps<Theme> => ({
  fontFamily: NUMBER_FONT,
  fontSize: 'min(7rem, 30vw, 24vh)',
  fontWeight: 800,
  lineHeight: 1,
  color: WRAP_COLORS.title,
  fontVariantNumeric: 'tabular-nums',
  [BESIDE]: { fontSize: 'min(10rem, 30vh)' },
});

export const getRuledLineStyle = (): SxProps<Theme> => ({
  py: 1.25,
  borderTop: `1px solid ${WRAP_COLORS.line}`,
  fontSize: '1.05rem',
});

export const getLineToggleStyle = (isShown: boolean): SxProps<Theme> => ({
  height: 40,
  px: 0.5,
  fontSize: '0.95rem',
  fontWeight: 600,
  color: isShown ? WRAP_COLORS.background : WRAP_COLORS.title,
  backgroundColor: isShown ? WRAP_COLORS.accentText : WRAP_COLORS.panel,
  border: `1px solid ${isShown ? WRAP_COLORS.accentText : WRAP_COLORS.outline}`,
  '& .MuiChip-icon': { color: 'inherit' },
  '&:hover, &.Mui-focusVisible': { backgroundColor: isShown ? '#d3c8fd' : '#20283a' },
  '&:focus-visible': FOCUS,
});

export const getPictureStyle = (): SxProps<Theme> => ({
  flexShrink: 0,
  height: 'min(30dvh, 250px)',
  aspectRatio: '9 / 16',
  borderRadius: '12px',
  border: `1px solid ${WRAP_COLORS.outline}`,
  backgroundColor: WRAP_COLORS.panel,
});

export const getSamplePictureStyle = (): SxProps<Theme> => ({
  width: { xs: 248, md: 312 },
  aspectRatio: '9 / 16',
  flexShrink: 0,
  borderRadius: '20px',
  backgroundColor: WRAP_COLORS.background,
  boxShadow: '0 24px 60px rgba(10, 15, 22, 0.35)',
});
