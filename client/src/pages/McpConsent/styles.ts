import { alpha, Theme } from '@mui/material/styles';

import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

const CARD_PADDING_X = { xs: 2, sm: 4 };

export const getConsentPageStyle = () => ({
  minHeight: 0,
  p: { xs: 1.5, sm: 2 },
});

export const getConsentCardStyle = () => ({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: 460,
  maxHeight: '100%',
  minHeight: 0,
  m: 'auto',
  borderRadius: 4,
});

export const getConsentCardContentStyle = () => ({
  px: CARD_PADDING_X,
  // ScrollableColumn sets its own end padding, which would push the content off centre.
  pr: CARD_PADDING_X,
  py: { xs: 2, sm: 4 },
});

export const getConsentFooterStyle = () => ({
  flexShrink: 0,
  px: CARD_PADDING_X,
  py: { xs: 1.5, sm: 2.5 },
  borderTop: 1,
  borderColor: 'divider',
});

export const getEditingPermissionStyle = (theme: Theme) => ({
  p: { xs: 1.5, sm: 2 },
  borderRadius: 2,
  borderColor: 'warning.main',
  backgroundColor: alpha(theme.palette.warning.main, 0.1),
});

export const getScopeGridStyle = () => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 0.5,
  m: 0,
  paddingInlineStart: 2.5,
});

export const getWorkspaceOptionStyle = (isSelected: boolean) => ({
  m: 0,
  py: { xs: 0.25, sm: 0.75 },
  paddingInlineEnd: 1.5,
  border: 1,
  borderRadius: 2,
  borderColor: isSelected ? 'primary.main' : 'divider',
});

export const SIGNED_IN_AVATAR_SIZE = 36;

export const SIGNED_IN_ROW = {
  titleProps: { fontWeight: 400, color: 'text.secondary' },
} satisfies Partial<ListRowLayoutProps>;
