import { alpha, SxProps, Theme } from '@mui/material';

export const CARD_HEIGHT = 60;

export const getDayCardStyle = (): SxProps<Theme> => ({
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '16px',
  overflow: 'hidden',
});

const TODAY_BACKGROUND = 'rgba(56, 189, 248, 0.08)';

const getCardBackground = (theme: Theme, needsReview: boolean, isToday: boolean) => {
  if (needsReview) {
    return alpha(theme.palette.primary.main, 0.1);
  }

  return isToday ? TODAY_BACKGROUND : theme.palette.background.paper;
};

export const getCardStyle =
  (needsReview: boolean, isToday: boolean, isPendingDelete: boolean): SxProps<Theme> =>
  theme => ({
    minHeight: CARD_HEIGHT,
    px: 1.5,
    py: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    cursor: isPendingDelete ? 'default' : 'pointer',
    boxShadow: 'none',
    borderRadius: 0,
    border: 0,
    borderBottom: `1px solid ${theme.palette.divider}`,
    borderLeft: needsReview ? `3px solid ${theme.palette.primary.main}` : 0,
    backgroundColor: getCardBackground(theme, needsReview, isToday),
    '.swipeable-wrapper:last-of-type &': { borderBottom: 0 },
    '& > :not(.undo-label)': { opacity: isPendingDelete ? 0.45 : 1 },
  });

export const getSecondaryLineStyle = (): SxProps<Theme> => ({
  flexWrap: 'nowrap',
  alignItems: 'center',
  columnGap: 0.5,
  height: '1.25rem',
  overflow: 'hidden',
  '& > *': { minWidth: 0, lineHeight: '1.25rem' },
});

// The category keeps its width first; the extra details give way when the row is tight.
export const getSecondaryPrimaryStyle = (): SxProps<Theme> => ({
  flexShrink: 0,
  maxWidth: '100%',
});
