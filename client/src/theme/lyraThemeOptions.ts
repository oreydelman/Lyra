import type { ThemeOptions } from '@mui/material/styles';
import {} from '@mui/x-date-pickers/themeAugmentation';

import { MAX_SELECTABLE_DATE, MIN_SELECTABLE_DATE } from '@/constants/dateRange';
import { getNumberStepperStyle } from '@/theme/numberStepper';

export const COLOR_MODE_STORAGE_KEY = 'lyra:colorMode';

// Lyra's month pickers hide the day grid and share one selectable range; MyUI's theme stays generic.
export const lyraThemeOptions: ThemeOptions = {
  components: {
    MuiInputBase: {
      styleOverrides: {
        input: ({ theme }) => getNumberStepperStyle(theme.palette.text.secondary),
      },
    },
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
  },
};
