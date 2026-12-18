import { SxProps, Theme } from '@mui/material';

// Below every dialog, so it can never cover a dialog's buttons; on phones it is a bottom sheet.
export const getBannerStyle = (isMobile: boolean): SxProps<Theme> => ({
  position: 'fixed',
  zIndex: theme => theme.zIndex.modal - 1,
  left: isMobile ? 0 : 16,
  right: isMobile ? 0 : 16,
  bottom: isMobile ? 0 : 16,
  maxWidth: isMobile ? 'none' : 720,
  mx: isMobile ? 0 : 'auto',
  p: 2,
  pt: isMobile ? 1.5 : 2,
  pb: isMobile ? 'max(16px, env(safe-area-inset-bottom))' : 2,
  borderRadius: isMobile ? '20px 20px 0 0' : 2,
  display: 'flex',
  flexDirection: isMobile ? 'column' : 'row',
  alignItems: isMobile ? 'stretch' : 'center',
  gap: 2,
  bgcolor: 'background.paper',
  border: theme => `1px solid ${theme.palette.divider}`,
  borderBottom: isMobile ? 'none' : undefined,
});

export const getSheetHandleStyle: SxProps<Theme> = {
  width: 40,
  height: 4,
  borderRadius: 2,
  bgcolor: 'divider',
  alignSelf: 'center',
};

export const getBannerActionsStyle = (isMobile: boolean): SxProps<Theme> => ({
  flexShrink: 0,
  width: isMobile ? '100%' : 'auto',
  display: 'grid',
  gridTemplateColumns: isMobile ? '1fr 2fr' : '1fr 1fr',
  gap: 1,
});
