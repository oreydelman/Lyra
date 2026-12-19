import { SvgIconComponent } from '@mui/icons-material';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Theme } from '@mui/material';

export type TrendDirection = 'up' | 'down' | 'neutral';

// Up is red and down is green because this is spending: more is worse, less is better.
export const getTrendColor = (direction: TrendDirection, theme: Theme) => {
  if (direction === 'up') {
    return theme.palette.error.main;
  }

  return direction === 'down' ? theme.palette.success.main : theme.palette.text.secondary;
};

export const getTrendIcon = (direction: TrendDirection): SvgIconComponent | undefined => {
  if (direction === 'neutral') {
    return undefined;
  }

  return direction === 'up' ? TrendingUpIcon : TrendingDownIcon;
};
