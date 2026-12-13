import { Theme } from '@mui/material/styles';
import { useEffect, useRef } from 'react';

import { ConfettiPiece, createBurst, drawPieces, movePieces } from '@/utils/confetti';

export const useConfetti = (theme: Theme, isStill: boolean) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pieces = useRef<ConfettiPiece[]>([]);
  const frame = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(timer.current);
    },
    []
  );

  const { primary, secondary, common } = theme.palette;
  const colors = [primary.main, primary.light, primary.dark, common.white, secondary.main];

  const animate = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');

    if (!canvas || !context) {
      return;
    }

    pieces.current = movePieces(pieces.current, canvas.clientHeight);
    drawPieces(context, pieces.current);
    frame.current = pieces.current.length ? requestAnimationFrame(animate) : 0;
  };

  const burst = (count: number, x: number, y: number, power: number) => {
    const canvas = canvasRef.current;

    if (isStill || !canvas) {
      return;
    }

    if (!frame.current) {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      canvas.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0);
      frame.current = requestAnimationFrame(animate);
    }

    pieces.current.push(...createBurst({ count, x, y, power, colors }));
  };

  const celebrateUnlock = (card: HTMLElement | null) => {
    const rect = card?.getBoundingClientRect();

    if (rect) {
      burst(120, rect.left + rect.width / 2, rect.top + rect.height / 2, 17);
    }

    timer.current = setTimeout(() => {
      burst(90, window.innerWidth * 0.05, window.innerHeight, 22);
      burst(90, window.innerWidth * 0.95, window.innerHeight, 22);
    }, 250);
  };

  const celebrateStart = () => burst(140, window.innerWidth / 2, window.innerHeight * 0.7, 20);

  return { canvasRef, celebrateUnlock, celebrateStart };
};
