import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ReactNode } from 'react';

interface FoldAwayProps {
  items: { key: string; content: ReactNode }[];
}

// Lyra-only: MyUI animates a row that arrives, and here rows leave when their expenses move.
const FoldAway = ({ items }: FoldAwayProps) => (
  <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: 'easeOut' }}>
    <AnimatePresence initial={false}>
      {items.map(({ key, content }) => (
        <motion.div
          key={key}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          style={{ overflow: 'hidden' }}
        >
          {content}
        </motion.div>
      ))}
    </AnimatePresence>
  </MotionConfig>
);

export default FoldAway;
