import { alpha, Theme } from '@mui/material/styles';

import { SectionLayoutProps } from '@/components/shared/ui/SectionLayout';

export const EXPENSE_ROW = {
  spacing: 1.5,
  sx: { minHeight: 60, paddingInlineStart: 0.5, paddingInlineEnd: 2 },
  titleProps: { variant: 'body1', fontWeight: 600 },
  valueProps: { variant: 'body1', fontWeight: 700 },
} as const;

export const MONTH_SECTION = {
  spacing: 1,
  titleProps: { component: 'h2', variant: 'body2', fontWeight: 600, color: 'text.secondary' },
} satisfies Partial<SectionLayoutProps>;

export const getListCardStyle = () => ({
  borderRadius: '16px',
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.paper',
  overflow: 'hidden',
});

export const getExpenseListStyle = () => ({
  ...getListCardStyle(),
  '& > * + *': { borderTop: '1px solid', borderColor: 'divider' },
});

// Stays in reach while a long list scrolls under it.
export const getTargetsCardStyle = () => (theme: Theme) => ({
  ...getListCardStyle(),
  position: 'sticky',
  bottom: 12,
  zIndex: 2,
  p: 2,
  boxShadow: `0 8px 28px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.35 : 0.12)}`,
});
