import { Theme } from '@mui/material';

import { BalanceStatus } from '@/utils/entities/cashTimeline';

export const CHART_MARGIN = { top: 14, right: 6, bottom: 22, left: 6 };
export const DATE_LABEL_OFFSET = 17;
export const LABEL_FONT_SIZE = 12;

export const getLineColor = ({ palette }: Theme, status: BalanceStatus) => {
  // The light theme's own amber and red are too pale for a thin line.
  const shade = palette.mode === 'dark' ? 'main' : 'dark';
  const colors: Record<BalanceStatus, string> = {
    positive: palette.primary.main,
    belowZero: palette.warning[shade],
    pastLimit: palette.error[shade],
  };

  return colors[status];
};
