import { motion,MotionConfig } from 'framer-motion';
import { ReactNode } from 'react';

interface MovingTileProps {
  id: string;
  // Takes the full width of the grid.
  isWide?: boolean;
  children: ReactNode;
}

// Lyra-only: MyUI has nothing that slides a tile between two grids, and a category that moves in or
// out of an umbrella should be seen moving.
const MovingTile = ({ id, isWide = false, children }: MovingTileProps) => (
  <MotionConfig reducedMotion="user">
    <motion.div
      layoutId={id}
      layout="position"
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'grid', minWidth: 0, ...(isWide && { gridColumn: '1 / -1' }) }}
    >
      {children}
    </motion.div>
  </MotionConfig>
);

export default MovingTile;
