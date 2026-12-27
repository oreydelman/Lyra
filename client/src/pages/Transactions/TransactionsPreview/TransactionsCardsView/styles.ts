import { alpha, SxProps, Theme } from '@mui/material';

export const CARD_HEIGHT = 60;

export const getDayHeaderStyle = (): SxProps<Theme> => ({ px: 1, pt: 1.5, pb: 0.75 });

export const getDayCardStyle = (followsApprovalGroup = false): SxProps<Theme> => ({
  mt: followsApprovalGroup ? 0.75 : 0,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '16px',
  overflow: 'hidden',
});

// A folder: the tab sits on the group's starting corner, so that corner is square.
export const getApprovalGroupStyle = (): SxProps<Theme> => ({
  border: '1.5px solid',
  borderColor: 'warning.main',
  borderRadius: '16px',
  borderStartStartRadius: 0,
  overflow: 'hidden',
});

export const getApprovalFolderTabStyle = (): SxProps<Theme> => ({
  alignSelf: 'flex-start',
  px: 1.5,
  py: 0.25,
  bgcolor: 'warning.main',
  color: 'warning.contrastText',
  borderStartStartRadius: '10px',
  borderStartEndRadius: '10px',
});

const TODAY_BACKGROUND = 'rgba(56, 189, 248, 0.08)';

const getCardBackground = (theme: Theme, needsReview: boolean, isToday: boolean) => {
  if (needsReview) {
    return alpha(theme.palette.primary.main, 0.1);
  }

  return isToday ? TODAY_BACKGROUND : theme.palette.background.paper;
};

// Opaque, unlike MyUI's row tint: the red delete layer sits under the row.
const getPressedBackground = ({ palette }: Theme) =>
  `color-mix(in srgb, ${palette.primary.main} 16%, ${palette.background.paper})`;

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
    transition: 'background-color 200ms ease-in-out',
    '&:active:not(:has(button:active))': isPendingDelete
      ? {}
      : { backgroundColor: getPressedBackground(theme), transitionDuration: '90ms' },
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
