import type { SxProps, Theme } from '@mui/material/styles';

import { NOTE_INKS, NoteInk } from '@/components/features/yearWrap/inks';

export const NUMBER_FONT = '"Nunito", "Heebo", system-ui, sans-serif';

// A phone held sideways is wide but short, so width alone cannot decide this.
const FRAMED = '@media (min-width: 600px) and (min-height: 600px)';
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const LARGEST_TITLE_REM = 7;
const SMALLEST_TITLE_REM = 2.5;
const TITLE_ROOM_REM = 28;

export const getDialogPaperStyle = (): SxProps<Theme> => ({
  alignItems: 'center',
  justifyContent: 'center',
  background: 'transparent',
  boxShadow: 'none',
});

export const getScrimStyle = (): SxProps<Theme> => ({ backgroundColor: 'rgba(18, 10, 48, 0.86)' });

export const getStageStyle = ({ paper, ink }: NoteInk): SxProps<Theme> => ({
  position: 'relative',
  overflow: 'hidden',
  width: '100%',
  height: '100dvh',
  color: ink,
  backgroundColor: paper,
  transition: 'background-color 0.6s ease',
  [FRAMED]: {
    width: 'auto',
    height: 'min(100dvh - 48px, 860px)',
    aspectRatio: '9 / 16',
    borderRadius: '20px',
  },
  [REDUCED_MOTION]: { transition: 'none' },
});

export const getBackdropStyle = (): SxProps<Theme> => ({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
});

export type Coverage = 'low' | 'high' | 'full';

const FADES: Record<Coverage, [start: string, end: string]> = {
  low: ['34%', '58%'],
  high: ['20%', '44%'],
  full: ['0%', '10%'],
};

/** Paper under the words, so the engraving never runs through them. */
export const getPaperFadeStyle = ({ paper }: NoteInk, coverage: Coverage): SxProps<Theme> => {
  const [start, end] = FADES[coverage];

  return {
    position: 'absolute',
    inset: 0,
    background: `linear-gradient(to bottom, ${paper}00 ${start}, ${paper}F2 ${end})`,
  };
};

export const getChromeStyle = (): SxProps<Theme> => ({
  position: 'relative',
  paddingInline: 3,
  paddingTop: 'max(12px, env(safe-area-inset-top))',
});

export const getProgressSegmentStyle = ({ ink }: NoteInk, isReached: boolean): SxProps<Theme> => ({
  flex: 1,
  height: 3,
  borderRadius: 2,
  backgroundColor: ink,
  opacity: isReached ? 1 : 0.22,
});

export const getContentStyle = (): SxProps<Theme> => ({
  position: 'relative',
  flex: 1,
  minHeight: 0,
  // Not paddingInline: ScrollableColumn sets its own pr, which would win on wide screens.
  pl: 3,
  pr: 3,
  py: 2,
});

export const getNavigationStyle = (): SxProps<Theme> => ({
  position: 'relative',
  paddingInline: 3,
  paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
});

export const getRoundButtonStyle = ({ ink }: NoteInk): SxProps<Theme> => ({
  width: 44,
  height: 44,
  color: ink,
  border: `1.5px solid ${ink}59`,
  '&:hover': { backgroundColor: `${ink}14` },
  '&:focus-visible': { outline: `3px solid ${ink}`, outlineOffset: 2 },
});

export const getFilledButtonStyle = ({ ink, paper }: NoteInk): SxProps<Theme> => ({
  color: paper,
  backgroundColor: ink,
  backdropFilter: 'none',
  '&:hover': { backgroundColor: ink, opacity: 0.92 },
  '&:focus-visible': { outline: `3px solid ${ink}`, outlineOffset: 2 },
  '&.Mui-disabled': { color: paper, backgroundColor: ink, opacity: 0.45 },
});

export const getOutlinedButtonStyle = ({ ink, paper }: NoteInk): SxProps<Theme> => ({
  color: ink,
  backgroundColor: `${paper}CC`,
  border: `1.5px solid ${ink}80`,
  backdropFilter: 'none',
  '&:hover': { backgroundColor: paper, borderColor: ink },
  '&:focus-visible': { outline: `3px solid ${ink}`, outlineOffset: 2 },
});

export const getLineToggleStyle = ({ ink, paper }: NoteInk, isShown: boolean): SxProps<Theme> => ({
  height: 36,
  fontWeight: 600,
  color: isShown ? paper : ink,
  backgroundColor: isShown ? ink : `${paper}CC`,
  border: `1.5px solid ${ink}80`,
  '& .MuiChip-icon': { color: 'inherit' },
  '&:hover, &.Mui-focusVisible': { backgroundColor: isShown ? ink : paper },
  '&:focus-visible': { outline: `3px solid ${ink}`, outlineOffset: 2 },
});

export const getPictureStyle = ({ ink }: NoteInk): SxProps<Theme> => ({
  alignSelf: 'center',
  // Kept small enough that the share button is on screen without scrolling.
  height: 'min(38dvh, 340px)',
  aspectRatio: '9 / 16',
  borderRadius: '12px',
  border: `1px solid ${ink}26`,
  boxShadow: `0 12px 28px ${ink}33`,
});

export const getSampleNoteStyle = (): SxProps<Theme> => ({
  width: { xs: 248, md: 312 },
  aspectRatio: '9 / 16',
  flexShrink: 0,
  borderRadius: '20px',
  backgroundColor: NOTE_INKS.violet.paper,
  boxShadow: `0 24px 60px ${NOTE_INKS.violet.ink}40`,
});

export const getBarTrackStyle = (): SxProps<Theme> => ({ width: '100%', height: 96 });

export const getBarStyle = (
  { ink, line }: NoteInk,
  share: number,
  isHighlighted: boolean
): SxProps<Theme> => ({
  width: '100%',
  minHeight: 3,
  height: `${share * 100}%`,
  borderRadius: '3px 3px 0 0',
  backgroundColor: isHighlighted ? ink : line,
  opacity: isHighlighted ? 1 : 0.45,
});

export const getRuledLineStyle = ({ line }: NoteInk): SxProps<Theme> => ({
  paddingBlock: 1.5,
  borderTop: `1px solid ${line}73`,
});

/** Long names shrink to stay on the note, and the longest ones wrap. */
export const getTitleStyle = (length: number): SxProps<Theme> => {
  const size = Math.min(LARGEST_TITLE_REM, Math.max(SMALLEST_TITLE_REM, TITLE_ROOM_REM / length));

  return {
    fontFamily: NUMBER_FONT,
    fontSize: { xs: `${size}rem`, sm: `${size * 1.15}rem` },
    fontWeight: 800,
    lineHeight: 1.05,
    // Keeps the tails of letters such as ץ inside the area the hatching is painted on.
    paddingBottom: '0.08em',
    overflowWrap: 'anywhere',
  };
};

/** Fine lines inside large print, the way a note prints its value. */
export const getHatchStyle = ({ ink, line }: NoteInk): SxProps<Theme> => ({
  color: 'transparent',
  backgroundImage: `repeating-linear-gradient(to bottom, ${ink} 0 2px, ${line} 2px 3px)`,
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  // Backgrounds are dropped in high contrast mode, which would leave the text invisible.
  '@media (forced-colors: active)': { color: 'CanvasText' },
});
