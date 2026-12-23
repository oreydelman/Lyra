import type { SxProps, Theme } from '@mui/material';

export const getArticleDetailsStyle = (): SxProps<Theme> => ({
  backgroundColor: 'transparent',
  backgroundImage: 'none',
  backdropFilter: 'none',
  border: 0,
  borderTop: '1px solid',
  borderColor: 'divider',
  borderRadius: '0 !important',
  '&::before': { display: 'none' },
  '& .MuiAccordionSummary-root': { minHeight: 48, px: 0, color: 'primary.main' },
  '& .MuiAccordionSummary-content': { my: 1 },
  '& .MuiAccordionSummary-expandIconWrapper': { color: 'primary.main' },
  '& .MuiAccordionDetails-root': { px: 0, pt: 0, pb: 2 },
});
