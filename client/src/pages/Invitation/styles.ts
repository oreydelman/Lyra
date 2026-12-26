import { alpha, SxProps, Theme } from '@mui/material';

const LYRA_PURPLE = '#534AB7';

export const INVITER_AVATAR_SIZE = 64;
export const SOCIAL_PROOF_AVATAR_SIZE = 24;

export const getFooterStripStyle = (): SxProps<Theme> => ({
  width: '100%',
  mt: 1,
  px: 2,
  py: 1.25,
  borderTop: theme => `1px solid ${alpha(theme.palette.text.primary, 0.08)}`,
  backgroundColor: theme => alpha(theme.palette.text.primary, 0.03),
});

export const getAcceptButtonStyle = (): SxProps<Theme> => ({
  width: '100%',
  borderRadius: 2,
  backgroundColor: LYRA_PURPLE,
  '&:hover': { backgroundColor: LYRA_PURPLE },
});

export const getDeclineLinkStyle = (isDisabled: boolean): SxProps<Theme> => ({
  cursor: isDisabled ? 'default' : 'pointer',
  opacity: isDisabled ? 0.5 : 1,
  background: 'none',
  border: 'none',
  padding: 0,
  font: 'inherit',
  fontSize: '0.75rem',
});
