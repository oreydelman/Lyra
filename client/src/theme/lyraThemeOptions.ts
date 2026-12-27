import { alpha, type Theme, type ThemeOptions } from '@mui/material/styles';
import {} from '@mui/x-date-pickers/themeAugmentation';

import { MAX_SELECTABLE_DATE, MIN_SELECTABLE_DATE } from '@/constants/dateRange';

export const COLOR_MODE_STORAGE_KEY = 'lyra:colorMode';

// MUI's own highlight is a faint tint of the brand color, too weak to see on either theme.
const getSkeletonHighlight = ({ palette }: Theme) =>
  alpha(palette.common.white, palette.mode === 'light' ? 0.5 : 0.12);

// Lyra's month pickers hide the day grid and share one selectable range; MyUI's theme stays generic.
export const lyraThemeOptions: ThemeOptions = {
  components: {
    MuiDatePicker: {
      defaultProps: {
        minDate: MIN_SELECTABLE_DATE,
        maxDate: MAX_SELECTABLE_DATE,
        slotProps: {
          textField: {
            size: 'small',
            sx: { width: 200 },
          },
          popper: {
            sx: {
              '& .MuiDateCalendar-root': {
                height: 'auto',
                minHeight: 'unset',
                paddingBottom: 1,
              },
              '& .MuiDayCalendar-root': {
                display: 'none',
              },
              '& .MuiPaper-root': {
                backdropFilter: 'blur(40px)',
                borderRadius: '16px',
              },
            },
          },
        },
      },
    },
    MuiSkeleton: {
      defaultProps: { animation: 'wave' },
      styleOverrides: {
        wave: ({ theme }) => ({
          // `hidden` would move the baseline of a skeleton that sits inside a line of text.
          overflow: 'clip',
          '&::after': {
            background: `linear-gradient(90deg, transparent, ${getSkeletonHighlight(theme)}, transparent)`,
            // The RTL plugin mirrors the sweep, and it should run left to right in Hebrew too.
            scale: theme.direction === 'rtl' ? '-1 1' : 'none',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '&::after': { animation: 'none' },
          },
        }),
      },
    },
  },
};
