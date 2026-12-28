import { alpha, SxProps, Theme } from '@mui/material';

export const getDialogPaperStyle = (isMobile: boolean): SxProps<Theme> => ({
  borderRadius: isMobile ? 0 : 3,
  bgcolor: isMobile ? 'background.default' : 'background.paper',
  backgroundImage: 'none',
  height: isMobile ? '100%' : 'min(640px, 90dvh)',
});

export const getStepScrollStyle: SxProps<Theme> = {
  flex: 1,
  minHeight: 0,
  pl: 3,
  pr: 3,
  pt: 3,
  pb: 2,
};

export const getStepFooterStyle: SxProps<Theme> = {
  flexShrink: 0,
  px: 3,
  pt: 1.5,
  pb: 'max(16px, env(safe-area-inset-bottom))',
  borderTop: 1,
  borderColor: 'divider',
};

export const getMainActionStyle: SxProps<Theme> = {
  minHeight: 52,
  borderRadius: 3,
  fontWeight: 700,
};

export const getDayTileStyle = (isSelected: boolean): SxProps<Theme> => ({
  flexDirection: 'column',
  py: 1.75,
  borderRadius: 3,
  color: isSelected ? 'primary.main' : 'text.primary',
  borderColor: isSelected ? 'primary.main' : 'divider',
  bgcolor: theme => (isSelected ? alpha(theme.palette.primary.main, 0.12) : 'action.hover'),
  '&:hover': { borderColor: 'primary.main' },
});

export const getBalanceInputStyle = () => ({ borderRadius: 3, fontSize: '1.5rem' });
