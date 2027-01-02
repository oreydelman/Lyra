import { Box, Portal, useMediaQuery, useTheme } from '@mui/material';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ReactNode, useState } from 'react';

import {
  getToastLayerStyle,
  TOAST_MAX_WIDTH,
  ToastPlace,
} from '@/components/shared/feedback/RingToast/styles';

interface ToastLayerProps {
  isOpen: boolean;
  // A new key replaces the toast on the screen instead of changing its words.
  toastKey: string | number;
  place: ToastPlace;
  role?: 'status' | 'alert';
  // Given when the toast may be flicked away on a phone.
  onFlickAway?: () => void;
  onHoldChange?: (isHeld: boolean) => void;
  children: ReactNode;
}

const DISTANCE = 28;
const FLICK_OFFSET = 20;
const FLICK_VELOCITY = 250;

const ToastLayer = ({
  isOpen,
  toastKey,
  place,
  role = 'status',
  onFlickAway,
  onHoldChange,
  children,
}: ToastLayerProps) => {
  const { breakpoints } = useTheme();
  const isPhone = useMediaQuery(breakpoints.down('sm'));
  const isStill = useReducedMotion();
  const [isMounted, setIsMounted] = useState(isOpen);

  // Mounted only while needed: an open dialog hides what was already on the page from screen readers.
  if (isOpen && !isMounted) {
    setIsMounted(true);
  }

  if (!isMounted) {
    return null;
  }

  const comesFromTop = place === 'top' || (place === 'message' && isPhone);
  const start = isStill ? 0 : comesFromTop ? -DISTANCE : DISTANCE;

  return (
    <Portal>
      <Box sx={getToastLayerStyle(place)}>
        <AnimatePresence onExitComplete={() => setIsMounted(false)}>
          {isOpen && (
            <motion.div
              key={toastKey}
              role={role}
              initial={{ opacity: 0, y: start, scale: isStill ? 1 : 0.96 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { type: 'spring', duration: 0.5, bounce: 0.18 },
              }}
              exit={{ opacity: 0, y: start * 0.7, transition: { duration: 0.18, ease: 'easeOut' } }}
              drag={isPhone && onFlickAway ? 'y' : false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.7, bottom: 0.08 }}
              onDragEnd={(_, { offset, velocity }) => {
                if (offset.y < -FLICK_OFFSET || velocity.y < -FLICK_VELOCITY) {
                  onFlickAway?.();
                }
              }}
              onPointerEnter={() => onHoldChange?.(true)}
              onPointerLeave={() => onHoldChange?.(false)}
              onPointerDown={() => onHoldChange?.(true)}
              onPointerUp={() => onHoldChange?.(false)}
              onPointerCancel={() => onHoldChange?.(false)}
              style={{
                gridArea: '1 / 1',
                maxWidth: `min(100%, ${TOAST_MAX_WIDTH}px)`,
                pointerEvents: 'auto',
              }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </Portal>
  );
};

export default ToastLayer;
