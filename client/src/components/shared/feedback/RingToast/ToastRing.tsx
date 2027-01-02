import { Box } from '@mui/material';
import { ReactNode } from 'react';

import { TOAST_RING } from '@/components/shared/feedback/RingToast/styles';
import { getRingStyle } from '@/pages/Budgets/components/BudgetRings/styles';

interface ToastRingProps {
  arc: ReactNode;
  children: ReactNode;
}

export const TOAST_CIRCLE = { cx: 50, cy: 50, r: 45, pathLength: 100 };

const ToastRing = ({ arc, children }: ToastRingProps) => (
  <Box component="span" sx={getRingStyle(TOAST_RING.size)}>
    <Box component="svg" aria-hidden viewBox="0 0 100 100" sx={{ position: 'absolute', inset: 0 }}>
      <g transform="rotate(-90 50 50)" fill="none" strokeWidth={TOAST_RING.strokeWidth}>
        <Box component="circle" {...TOAST_CIRCLE} sx={{ stroke: theme => theme.palette.action.selected }} />
        {arc}
      </g>
    </Box>
    {children}
  </Box>
);

export default ToastRing;
