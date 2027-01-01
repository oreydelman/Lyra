import { media } from '@oreydelman/myui';

export const getInsightLineStyle = () => ({
  gap: 1,
  minHeight: 40,
  px: 1.5,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '10px',
  textAlign: 'start',
  [media.canHover]: { '&:hover': { bgcolor: 'action.hover' } },
  '&.Mui-focusVisible': { bgcolor: 'action.focus' },
});
