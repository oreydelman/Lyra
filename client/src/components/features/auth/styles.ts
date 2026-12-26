import { alpha, SxProps, Theme } from '@mui/material';
import { CSSProperties } from 'react';

import { CODE_SWEEP_FADE_MS, CODE_SWEEP_STEP_MS } from './waitForCodeSweep';

const getCodeSweepTransition = (index: number) => ({
  transition: `border-color ${CODE_SWEEP_FADE_MS}ms, background-color ${CODE_SWEEP_FADE_MS}ms`,
  transitionDelay: `${index * CODE_SWEEP_STEP_MS}ms`,
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
});

const getCodeBorderColor = (isActive: boolean, hasError: boolean, isAccepted: boolean) => {
  if (isAccepted) {
    return 'success.main';
  }

  if (hasError) {
    return 'error.main';
  }

  return isActive ? 'primary.main' : 'divider';
};

export const getCodeBoxStyle = (
  index: number,
  isActive: boolean,
  hasError: boolean,
  isAccepted: boolean
): SxProps<Theme> => ({
  width: { xs: 44, sm: 52 },
  height: { xs: 52, sm: 56 },
  '& input': {
    textAlign: 'center',
    fontSize: '1.35rem',
    fontWeight: 600,
    p: 0,
    height: '100%',
  },
  '& .MuiOutlinedInput-root': {
    height: '100%',
    borderRadius: 2,
    bgcolor: isAccepted
      ? (theme: Theme) => alpha(theme.palette.success.main, 0.16)
      : 'action.hover',
    ...getCodeSweepTransition(index),
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: getCodeBorderColor(isActive, hasError, isAccepted),
    borderWidth: isActive || isAccepted ? 2 : 1,
    ...getCodeSweepTransition(index),
  },
});

const EYE_SLASH_MS = 250;

export const getEyeSlashStyle = (isDrawn: boolean): CSSProperties => ({
  strokeDasharray: '1 2',
  strokeDashoffset: isDrawn ? 0 : 1,
  // A round cap would leave a dot behind once the line has wiped away.
  opacity: isDrawn ? 1 : 0,
  transition: `stroke-dashoffset ${EYE_SLASH_MS}ms ease, opacity 0s ${isDrawn ? 0 : EYE_SLASH_MS}ms`,
});
