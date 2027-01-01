import { Theme } from '@mui/material';
import { media } from '@oreydelman/myui';

import { BudgetStatus } from '@/utils/entities/budgetUsage';

export type BudgetRowLevel = 'top' | 'sub';

const TOUCH_TARGET = 44;
const SUMMARY_COLUMNS = 'auto minmax(150px, 1.1fr) minmax(100px, 1.3fr) 168px 156px 20px';

export const getBudgetListStyle = () => ({
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '16px',
  bgcolor: 'background.paper',
  overflow: 'hidden',
  '& > * + *': { borderTop: '1px solid', borderColor: 'divider' },
});

export const getUnbudgetedListStyle = () => ({
  ...getBudgetListStyle(),
  borderStyle: 'dashed',
  bgcolor: 'transparent',
});

export const getBudgetPageStyle = () => ({ width: '100%', maxWidth: 1040, mx: 'auto' });

export const getExpenseDateStyle = () => ({ width: 40, flexShrink: 0 });

const getRowPadding = (level: BudgetRowLevel) => ({
  paddingInlineStart: level === 'sub' ? { xs: 4, lg: 6 } : { xs: 2, lg: 2.5 },
  paddingInlineEnd: { xs: 2, lg: 2.5 },
});

export const getSummaryStyle = (level: BudgetRowLevel) => ({
  display: 'grid',
  width: '100%',
  minHeight: { xs: 68, lg: 64 },
  py: 1,
  ...getRowPadding(level),
  alignItems: 'center',
  textAlign: 'start',
  columnGap: { xs: 1.5, lg: 2 },
  rowGap: { xs: 0.75, lg: 0 },
  gridTemplateColumns: { xs: 'auto minmax(0, 1fr) auto', lg: SUMMARY_COLUMNS },
  gridTemplateAreas: {
    xs: '"icon name left" "icon bar bar"',
    lg: '"icon name bar amounts left arrow"',
  },
  [media.canHover]: { '&:hover': { bgcolor: 'action.hover' } },
  '&.Mui-focusVisible': { bgcolor: 'action.focus' },
});

export const getExpandArrowStyle = (isOpen: boolean) => ({
  gridArea: 'arrow',
  display: { xs: 'none', lg: 'block' },
  color: 'text.secondary',
  transform: isOpen ? 'rotate(180deg)' : 'none',
  transition: 'transform 200ms ease',
  [media.reducedMotion]: { transition: 'none' },
});

export const getLeftColor =
  (status: BudgetStatus) =>
  ({ palette }: Theme) => {
    const colors: Record<BudgetStatus, string> = {
      over: palette.error.main,
      full: palette.text.secondary,
      // The regular amber is too light to read on white.
      low: palette.mode === 'light' ? palette.warning.dark : palette.warning.main,
      fine: palette.text.primary,
    };

    return colors[status];
  };

export const getUsageBarStyle = () => ({
  display: 'flex',
  gap: '2px',
  height: 6,
  borderRadius: 3,
  overflow: 'hidden',
  bgcolor: 'action.selected',
});

export const getUsagePartStyle =
  (percent: number, color: (theme: Theme) => string) => (theme: Theme) => ({
    width: `${percent}%`,
    borderRadius: 3,
    bgcolor: color(theme),
    transition: 'width 300ms ease',
    [media.reducedMotion]: { transition: 'none' },
  });

export const getDetailsStyle = (level: BudgetRowLevel) => ({
  ...getRowPadding(level),
  paddingInlineStart: { xs: 2, lg: level === 'sub' ? 11.5 : 9 },
  pt: 0.5,
  pb: 2,
});

export const getSpentRowStyle = (level: BudgetRowLevel) => ({
  minHeight: 60,
  py: 1,
  ...getRowPadding(level),
});

export const getSetBudgetFormStyle = (level: BudgetRowLevel) => ({
  ...getRowPadding(level),
  pt: 0.5,
  pb: 2,
});

export const getEditLimitStyle = () => ({
  minHeight: TOUCH_TARGET,
  px: 1,
  fontSize: '1rem',
  fontWeight: 600,
});

export const getRowActionStyle = () => ({ minHeight: TOUCH_TARGET });

export const getIconActionStyle = () => ({ width: TOUCH_TARGET, height: TOUCH_TARGET });

export const getLimitFieldStyle = () => ({ width: 120 });

export const getPressableRowStyle = () => ({
  display: 'block',
  width: '100%',
  textAlign: 'start',
  [media.canHover]: { '&:hover': { bgcolor: 'action.hover' } },
  '&.Mui-focusVisible': { bgcolor: 'action.focus' },
});
