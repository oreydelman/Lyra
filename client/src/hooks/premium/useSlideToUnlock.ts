import { KeyboardEvent, PointerEvent, useRef, useState } from 'react';

import { THUMB_INSET, THUMB_SIZE } from '@/components/features/premium/styles';

const UNLOCK_THRESHOLD = 0.85;
const KEYBOARD_SLIDE_MS = 300;

interface UseSlideToUnlockProps {
  unlock: () => void;
  isRtl: boolean;
}

export const useSlideToUnlock = ({ unlock, isRtl }: UseSlideToUnlockProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);
  const isFinished = useRef(false);
  const [position, setPosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const findMaxPosition = () =>
    Math.max(0, (trackRef.current?.clientWidth ?? 0) - THUMB_SIZE - THUMB_INSET * 2);

  const findDistance = (clientX: number) => {
    const moved = (clientX - (dragStartX.current ?? clientX)) * (isRtl ? -1 : 1);

    return Math.max(0, Math.min(findMaxPosition(), moved));
  };

  const finishSlide = () => {
    isFinished.current = true;
    setPosition(findMaxPosition());
  };

  const startDrag = (event: PointerEvent<HTMLElement>) => {
    if (isFinished.current) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartX.current = event.clientX;
    setIsDragging(true);
  };

  const drag = (event: PointerEvent<HTMLElement>) => {
    if (dragStartX.current !== null) {
      setPosition(findDistance(event.clientX));
    }
  };

  const releaseDrag = (event: PointerEvent<HTMLElement>) => {
    if (dragStartX.current === null) {
      return;
    }

    const hasPassed = findDistance(event.clientX) > findMaxPosition() * UNLOCK_THRESHOLD;
    dragStartX.current = null;
    setIsDragging(false);

    if (hasPassed) {
      finishSlide();
      unlock();
    } else {
      setPosition(0);
    }
  };

  const cancelDrag = () => {
    if (dragStartX.current === null) {
      return;
    }

    dragStartX.current = null;
    setIsDragging(false);
    setPosition(0);
  };

  const unlockWithKeyboard = (event: KeyboardEvent<HTMLElement>) => {
    const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';

    if (isFinished.current || !['Enter', ' ', forwardKey].includes(event.key)) {
      return;
    }

    event.preventDefault();
    finishSlide();
    setTimeout(unlock, KEYBOARD_SLIDE_MS);
  };

  const maxPosition = findMaxPosition();

  return {
    trackRef,
    position,
    isDragging,
    percent: maxPosition ? Math.round((position / maxPosition) * 100) : 0,
    thumbHandlers: {
      onPointerDown: startDrag,
      onPointerMove: drag,
      onPointerUp: releaseDrag,
      onPointerCancel: cancelDrag,
      onKeyDown: unlockWithKeyboard,
    },
  };
};
