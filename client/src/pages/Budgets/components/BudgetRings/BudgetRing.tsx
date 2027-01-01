import { Box, useTheme } from '@mui/material';
import { ReactNode } from 'react';

import { getRingArcStyle, getRingStyle } from '@/pages/Budgets/components/BudgetRings/styles';
import { BudgetUsage } from '@/utils/entities/budgetUsage';

interface BudgetRingProps {
  // Null when there is no budget to compare with.
  usage: BudgetUsage | null;
  size: number;
  strokeWidth: number;
  children: ReactNode;
}

const CIRCLE = { cx: 50, cy: 50, r: 45, pathLength: 100 };
const GAP = 4;

const BudgetRing = ({ usage, size, strokeWidth, children }: BudgetRingProps) => {
  const { palette } = useTheme();
  const isOver = usage?.status === 'over';
  const usedLength = usage ? Math.max(0, usage.usedPercent - (isOver ? GAP : 0)) : 0;
  const overLength = usage ? Math.max(0, usage.overPercent - GAP) : 0;
  const usedColor = usage?.status === 'low' ? palette.warning.main : palette.text.secondary;

  return (
    <Box component="span" sx={getRingStyle(size)}>
      <Box
        component="svg"
        aria-hidden
        viewBox="0 0 100 100"
        sx={{ position: 'absolute', inset: 0 }}
      >
        <g transform="rotate(-90 50 50)" fill="none" strokeWidth={strokeWidth}>
          {usage ? (
            <circle {...CIRCLE} stroke={palette.action.selected} />
          ) : (
            <circle
              {...CIRCLE}
              stroke={palette.text.secondary}
              strokeWidth={strokeWidth / 3}
              strokeDasharray="2 2"
            />
          )}
          {usedLength > 0 && (
            <Box
              component="circle"
              {...CIRCLE}
              stroke={usedColor}
              strokeDasharray={`${usedLength} 100`}
              sx={getRingArcStyle()}
            />
          )}
          {overLength > 0 && (
            <Box
              component="circle"
              {...CIRCLE}
              stroke={palette.error.main}
              strokeDasharray={`${overLength} 100`}
              strokeDashoffset={-(usage?.usedPercent ?? 0)}
              sx={getRingArcStyle()}
            />
          )}
        </g>
      </Box>
      {children}
    </Box>
  );
};

export default BudgetRing;
