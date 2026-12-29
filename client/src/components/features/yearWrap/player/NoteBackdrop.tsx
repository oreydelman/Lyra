import type { WrapPattern } from '@lyra/shared';
import { Box } from '@mui/material';
import { motion, useReducedMotion } from 'framer-motion';
import { useId, useMemo } from 'react';

import {
  buildRosette,
  buildWaves,
  NOTE_HEIGHT,
  NOTE_WIDTH,
  ROSETTE_SIZE,
} from '@/components/features/yearWrap/engraving';
import type { NoteInk } from '@/components/features/yearWrap/inks';
import {
  Coverage,
  getBackdropStyle,
  getPaperFadeStyle,
} from '@/components/features/yearWrap/styles';

interface NoteBackdropProps {
  pattern: WrapPattern;
  ink: NoteInk;
  stepIndex: number;
  coverage: Coverage;
  isRtl: boolean;
}

interface Pose {
  /** Where the middle of the rosette sits, as a share of its own size. */
  x: number;
  y: number;
  scale: number;
}

const POSES: Pose[] = [
  { x: 0.1, y: -0.08, scale: 1 },
  { x: 0.34, y: -0.22, scale: 1.08 },
  { x: -0.2, y: -0.14, scale: 1.02 },
  { x: 0.18, y: -0.28, scale: 1.1 },
  { x: -0.32, y: -0.2, scale: 1.06 },
];
const TURN_PER_STEP = 28;
const ROSETTE_WIDTH = '112%';
const CENTERED = -0.0535;
const TRAVEL = { duration: 1.1, ease: [0.22, 1, 0.36, 1] as const };

// Lyra-only: the engraving is drawn from a person's purchases.
const NoteBackdrop = ({ pattern, ink, stepIndex, coverage, isRtl }: NoteBackdropProps) => {
  const gradientId = useId();
  const isStill = useReducedMotion();
  const rings = useMemo(() => buildRosette(pattern), [pattern]);
  const waves = useMemo(() => buildWaves(pattern), [pattern]);
  const pose = POSES[stepIndex % POSES.length];
  const x = CENTERED + (isRtl ? -pose.x : pose.x);

  return (
    <Box aria-hidden sx={getBackdropStyle()}>
      {/* Placed with inline styles because the right-to-left plugin mirrors everything in sx. */}
      <svg
        viewBox={`0 0 ${NOTE_WIDTH} ${NOTE_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <path d={waves} fill="none" stroke={ink.line} strokeWidth={1.4} opacity={0.3} />
      </svg>
      <motion.div
        initial={isStill ? false : { clipPath: 'circle(0% at 50% 50%)' }}
        animate={{ clipPath: 'circle(72% at 50% 50%)' }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <motion.div
          initial={false}
          animate={{
            x: `${x * 100}%`,
            y: `${pose.y * 100}%`,
            scale: pose.scale,
            rotate: stepIndex * TURN_PER_STEP,
          }}
          transition={isStill ? { duration: 0 } : TRAVEL}
          style={{ position: 'absolute', left: 0, top: 0, width: ROSETTE_WIDTH, aspectRatio: '1' }}
        >
          <svg
            viewBox={`0 0 ${ROSETTE_SIZE} ${ROSETTE_SIZE}`}
            style={{ display: 'block', width: '100%', height: '100%' }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0.2" stopColor={ink.line} />
                <stop offset="0.95" stopColor={ink.lineEnd} />
              </linearGradient>
            </defs>
            <g fill="none" stroke={`url(#${gradientId})`}>
              {rings.map(ring => (
                <g key={ring.radius}>
                  {ring.isBusiest && (
                    <circle
                      cx={ROSETTE_SIZE / 2}
                      cy={ROSETTE_SIZE / 2}
                      r={ring.radius}
                      strokeWidth={ring.thickness}
                      opacity={0.24}
                    />
                  )}
                  <path d={ring.path} strokeWidth={ring.isBusiest ? 2 : 1.3} />
                </g>
              ))}
            </g>
          </svg>
        </motion.div>
      </motion.div>
      <Box sx={getPaperFadeStyle(ink, coverage)} />
    </Box>
  );
};

export default NoteBackdrop;
