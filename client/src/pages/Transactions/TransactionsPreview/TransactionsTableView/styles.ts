import { alpha, SxProps, Theme } from '@mui/material';

// Fixed widths keep neighbouring columns together; the note column absorbs the spare width.
export const COLUMN_WIDTHS = {
  transaction: { xs: 180, lg: 260 },
  amount: { xs: 100, lg: 130 },
  category: { xs: 150, lg: 200 },
  account: { xs: 130, lg: 180 },
  actions: 72,
};

// Wide enough for every built-in Hebrew category, so only longer names stand out.
export const CATEGORY_CELL_PILL = { size: 'small', sx: { minWidth: 128 } } as const;

export const GHOST_CATEGORY_CELL_PILL = {
  size: 'small',
  sx: { ...CATEGORY_CELL_PILL.sx, borderStyle: 'dashed', color: 'text.secondary' },
} as const;

// English's "Waiting for approval" under the amount is much longer than Hebrew's, so the column grows.
const ENGLISH_AMOUNT_WIDTH = { xs: 170, lg: 180 };

// It takes the room from the account, or the columns would not fit side by side on a small laptop.
const ENGLISH_ACCOUNT_WIDTH = { xs: 130, lg: 150, xl: 180 };

export const getAmountColumnWidth = (language: string) =>
  language.startsWith('en') ? ENGLISH_AMOUNT_WIDTH : COLUMN_WIDTHS.amount;

export const getAccountColumnWidth = (language: string) =>
  language.startsWith('en') ? ENGLISH_ACCOUNT_WIDTH : COLUMN_WIDTHS.account;

export const getTableStyle = (isFillingHeight: boolean): SxProps<Theme> => ({
  tableLayout: 'fixed',
  height: isFillingHeight ? '100%' : 'auto',
  borderCollapse: 'separate',
  borderSpacing: 0,
  '& th': {
    backgroundColor: 'background.paper',
    fontWeight: 600,
    color: 'text.secondary',
    borderBottom: '1px solid',
    borderColor: 'divider',
  },
  '& td': {
    borderBottom: '1px solid',
    borderColor: 'divider',
  },
});

const TODAY_BACKGROUND = 'rgba(56, 189, 248, 0.08)';
const TODAY_HOVER_BACKGROUND = 'rgba(56, 189, 248, 0.15)';

const getRestingBackground = (theme: Theme, needsReview: boolean, isToday: boolean) => {
  if (needsReview) {
    return alpha(theme.palette.primary.main, 0.1);
  }

  return isToday ? TODAY_BACKGROUND : 'transparent';
};

const getHoverBackground = (theme: Theme, needsReview: boolean, isToday: boolean) => {
  if (needsReview) {
    return alpha(theme.palette.primary.main, 0.16);
  }

  return isToday ? TODAY_HOVER_BACKGROUND : theme.palette.action.hover;
};

const PENDING_DELETE_OPACITY = 0.45;

export const getRowStyle =
  (needsReview: boolean, isToday: boolean, isPendingDelete: boolean): SxProps<Theme> =>
  theme => ({
    cursor: isPendingDelete ? 'default' : 'pointer',
    backgroundColor: getRestingBackground(theme, needsReview, isToday),
    '& > td:first-of-type': {
      borderLeft: needsReview ? `3px solid ${theme.palette.primary.main}` : 0,
    },
    '&:hover': {
      backgroundColor: getHoverBackground(theme, needsReview, isToday),
    },
    // The actions cell stays at full strength so the undo button is easy to see and press.
    '& > td:not(:last-of-type)': { opacity: isPendingDelete ? PENDING_DELETE_OPACITY : 1 },
    '& .undo-on-hover': { opacity: 0 },
    '&:hover .undo-on-hover, & .undo-on-hover:focus-visible': { opacity: 1 },
  });

export const getDayCellStyle = (): SxProps<Theme> => theme => ({
  py: 1,
  backgroundColor: alpha(theme.palette.text.secondary, 0.06),
});
