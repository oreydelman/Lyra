import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { useId } from 'react';

import {
  buildFireworkStreaks,
  FIREWORK_REACH,
} from '@/pages/Overview/YearWrapBanner/buildFireworkStreaks';
import { getFireworkStyle } from '@/pages/Overview/YearWrapBanner/styles';

interface FireworkProps {
  color: string;
  size: number;
  delay: number;
  sx: SxProps<Theme>;
}

const STREAKS = buildFireworkStreaks();
const VIEW = FIREWORK_REACH * 1.25;

/** Drawn as thin streaks, like the fireworks that end the wrap itself. */
const Firework = ({ color, size, delay, sx }: FireworkProps) => {
  const fadeId = useId();
  const glowId = useId();

  return (
    <Box
      component="svg"
      viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`}
      aria-hidden
      sx={[getFireworkStyle(size, delay), ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <radialGradient
        id={fadeId}
        gradientUnits="userSpaceOnUse"
        cx={0}
        cy={0}
        r={FIREWORK_REACH * 1.1}
      >
        <stop offset="0.25" stopColor={color} stopOpacity={0} />
        <stop offset="0.85" stopColor={color} />
      </radialGradient>
      <radialGradient id={glowId}>
        <stop stopColor={color} stopOpacity={0.4} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
      <circle r={FIREWORK_REACH} fill={`url(#${glowId})`} />
      {STREAKS.map(streak => (
        <path key={streak} d={streak} pathLength={1} stroke={`url(#${fadeId})`} />
      ))}
    </Box>
  );
};

export default Firework;
