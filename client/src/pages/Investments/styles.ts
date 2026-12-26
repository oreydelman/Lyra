import { alpha, SxProps, Theme } from '@mui/material';

import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';
import { SectionLayoutProps } from '@/components/shared/ui/SectionLayout';
import type { FundColor } from '@/theme/investmentColors';

const CARD_RADIUS = 2;
const BADGE_MIN_WIDTH = 38;
const BADGE_FONT_SIZE = '0.6875rem';

export const getInvestmentCardStyle = (): SxProps<Theme> => ({
  bgcolor: 'background.paper',
  borderRadius: CARD_RADIUS,
  p: { xs: 2, md: 2.5 },
});

export const getOverviewCardStyle = (): SxProps<Theme> => ({
  bgcolor: 'background.paper',
  borderRadius: CARD_RADIUS,
  overflow: 'hidden',
  flexDirection: { xs: 'column', lg: 'row' },
});

const SIDE_PANEL_WIDTH = 380;

export const getOverviewSidePanelStyle = (): SxProps<Theme> => ({
  p: { xs: 2, md: 3 },
  width: { lg: SIDE_PANEL_WIDTH },
  flexShrink: 0,
  borderStyle: 'solid',
  borderWidth: 0,
  borderBottomWidth: { xs: '1px', lg: 0 },
  borderInlineEndWidth: { xs: 0, lg: '1px' },
  borderColor: 'divider',
});

export const getProfitPillStyle = (isLoss: boolean): SxProps<Theme> => ({
  px: 1.25,
  py: 0.5,
  borderRadius: '8px',
  color: isLoss ? 'error.main' : 'success.main',
  bgcolor: theme => alpha(isLoss ? theme.palette.error.main : theme.palette.success.main, 0.12),
});

const PURCHASE_CARD_WIDTH = 300;

// Phones stack the cards at full width; from tablet up they scroll sideways.
export const getPurchaseStripStyle = (): SxProps<Theme> => ({
  flexDirection: { xs: 'column', sm: 'row' },
  gap: 1.5,
  overflowX: { xs: 'visible', sm: 'auto' },
  pb: { xs: 0, sm: 1 },
  scrollSnapType: { xs: 'none', sm: 'x proximity' },
  scrollbarWidth: 'thin',
});

export const getPurchaseCardStyle = (isClickable: boolean): SxProps<Theme> => ({
  width: { xs: '100%', sm: PURCHASE_CARD_WIDTH },
  flexShrink: 0,
  scrollSnapAlign: 'start',
  bgcolor: 'background.paper',
  borderRadius: '20px',
  border: '1px solid',
  borderColor: theme => alpha(theme.palette.text.secondary, 0.22),
  p: 2,
  alignItems: 'stretch',
  textAlign: 'start',
  cursor: isClickable ? 'pointer' : 'default',
  transition: 'border-color 150ms ease-out, background-color 150ms ease-out',
  '&:hover, &.Mui-focusVisible': isClickable
    ? {
        borderColor: 'primary.main',
        bgcolor: theme => alpha(theme.palette.primary.main, 0.06),
      }
    : {},
});

export const getFundDotStyle = (color: FundColor): SxProps<Theme> => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  bgcolor: color.main,
  flexShrink: 0,
});

export const getFundBadgeStyle = (color: FundColor): SxProps<Theme> => ({
  color: color.tint,
  bgcolor: alpha(color.main, 0.12),
  borderRadius: '8px',
  fontSize: BADGE_FONT_SIZE,
  fontWeight: 700,
  px: '6px',
  py: '4px',
  minWidth: BADGE_MIN_WIDTH,
  textAlign: 'center',
  lineHeight: 1.2,
  flexShrink: 0,
});

export const PRICES_DATE_STYLE = { fontSize: '0.75rem' };

export const SUMMARY_VALUE_STYLE = {
  fontSize: { xs: '2.5rem', md: '3rem' },
  fontWeight: 700,
  lineHeight: 1.1,
};

export const SUMMARY_STAT_STYLE = { fontSize: '1.125rem', fontWeight: 700 };

export const PILL_TEXT_STYLE = { fontSize: '0.8125rem' };

export const SMALL_TEXT_STYLE = { fontSize: '0.8125rem' };

export const INVESTMENT_SECTION = {
  titleProps: { variant: 'body1', sx: { fontSize: '1.125rem' } },
  subtitleProps: { variant: 'body1', sx: SMALL_TEXT_STYLE },
} satisfies Partial<SectionLayoutProps>;

export const ALLOCATION_SECTION = {
  spacing: 2,
  titleProps: {
    variant: 'body1',
    fontWeight: 400,
    color: 'text.secondary',
    sx: { fontSize: '0.875rem' },
  },
} satisfies Partial<SectionLayoutProps>;

export const ALLOCATION_ROW = {
  spacing: 1,
  titleProps: {
    variant: 'body1',
    dir: 'ltr',
    fontWeight: 600,
    // A fund's name reads left to right, but it still sits next to its dot.
    sx: { fontSize: '0.875rem', alignSelf: 'flex-start', maxWidth: '100%' },
  },
} satisfies Partial<ListRowLayoutProps>;

export const ORIGINAL_AMOUNT_STYLE = { fontSize: '0.6875rem' };

export const PURCHASE_PROFIT_STYLE = { fontSize: '1.0625rem', fontWeight: 700 };

export const ALLOCATION_DONUT = { size: 96, strokeWidth: 10 };

export const SPARKLINE_HEIGHT = 40;

// A ring rather than a disc, so the placeholder has the donut's shape.
export const getDonutSkeletonStyle = (): SxProps<Theme> => {
  const holeRadius = ALLOCATION_DONUT.size / 2 - ALLOCATION_DONUT.strokeWidth;

  return {
    flexShrink: 0,
    mask: `radial-gradient(circle, transparent ${holeRadius - 0.5}px, #000 ${holeRadius + 0.5}px)`,
  };
};
