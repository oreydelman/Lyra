import { Box } from '@mui/material';
import { motion, MotionValue } from 'framer-motion';

import lyraMark from '@/assets/lyraIconNoBg.webp';

import { getMarkFloatStyle, getMarkShadowStyle, getMarkStageStyle } from './styles';

const DEPTH_LAYERS = 18;
const LAYER_GAP = 2;

// Copies of the flat mark stacked behind each other give it a solid edge when it turns.
const layers = Array.from({ length: DEPTH_LAYERS }, (_, index) => ({
  depth: (index - DEPTH_LAYERS + 1) * LAYER_GAP,
  brightness: index === DEPTH_LAYERS - 1 ? 1.08 : 0.35 + (index / DEPTH_LAYERS) * 0.35,
}));

interface BrandMark3DProps {
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
}

const BrandMark3D = ({ rotateX, rotateY }: BrandMark3DProps) => (
  <Box sx={getMarkStageStyle} aria-hidden>
    <Box sx={getMarkFloatStyle}>
      <motion.div
        style={{
          rotateX,
          rotateY,
          position: 'relative',
          height: '100%',
          transformStyle: 'preserve-3d',
        }}
      >
        {layers.map(({ depth, brightness }) => (
          <Box
            key={depth}
            component="img"
            src={lyraMark}
            alt=""
            draggable={false}
            style={{ transform: `translateZ(${depth}px)`, filter: `brightness(${brightness})` }}
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          />
        ))}
      </motion.div>
    </Box>
    <Box sx={getMarkShadowStyle} />
  </Box>
);

export default BrandMark3D;
