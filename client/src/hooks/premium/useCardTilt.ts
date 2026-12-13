import { useEffect, useRef } from 'react';

const HOVER_DEGREES = 22;
const DRAG_DEGREES_PER_CARD = 60;
const MAX_DRAG_DEGREES = 40;
const PRESSED_SCALE = 1.05;

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

interface Tilt {
  x: number;
  y: number;
}

const rotate = (card: HTMLElement, { x, y }: Tilt, scale = 1) => {
  card.style.transform = `rotateX(${x}deg) rotateY(${y}deg) scale(${scale})`;
};

const tiltToward = (area: HTMLElement, event: PointerEvent): Tilt => {
  const rect = area.getBoundingClientRect();
  const x = clamp((event.clientX - rect.left) / rect.width - 0.5, 0.5);
  const y = clamp((event.clientY - rect.top) / rect.height - 0.5, 0.5);

  return { x: -y * 2 * HOVER_DEGREES, y: x * 2 * HOVER_DEGREES };
};

export const useCardTilt = (isStill: boolean) => {
  const cardRef = useRef<HTMLDivElement>(null);

  // Set on the element directly: a pointer move must not re-render the screen.
  useEffect(() => {
    const card = cardRef.current;

    if (isStill || !card) {
      return;
    }

    // Touch and drag are read from the still parent: a tilting element keeps moving its own hit area.
    const area = card.parentElement ?? card;
    let drag: { pointerId: number; x: number; y: number; tilt: Tilt } | null = null;

    const startDrag = (event: PointerEvent) => {
      event.preventDefault();
      area.setPointerCapture(event.pointerId);
      drag = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        tilt: tiltToward(area, event),
      };
      // A press alone already lifts the card, so a long press on a phone is answered.
      card.style.transition = 'transform .12s ease-out';
      rotate(card, drag.tilt, PRESSED_SCALE);
    };

    // Each move adds to the last tilt, so reversing at the limit responds at once.
    const followDrag = (current: NonNullable<typeof drag>, event: PointerEvent) => {
      const degreesPerPixel = DRAG_DEGREES_PER_CARD / area.offsetWidth;
      const movedX = (event.clientX - current.x) * degreesPerPixel;
      const movedY = (current.y - event.clientY) * degreesPerPixel;

      current.tilt = {
        x: clamp(current.tilt.x + movedY, MAX_DRAG_DEGREES),
        y: clamp(current.tilt.y + movedX, MAX_DRAG_DEGREES),
      };
      current.x = event.clientX;
      current.y = event.clientY;
      card.style.transition = 'none';
      rotate(card, current.tilt, PRESSED_SCALE);
    };

    const move = (event: PointerEvent) => {
      if (drag?.pointerId === event.pointerId) {
        followDrag(drag, event);
      } else if (!drag && event.pointerType === 'mouse') {
        rotate(card, tiltToward(area, event));
      }
    };

    const endDrag = (event: PointerEvent) => {
      if (drag?.pointerId !== event.pointerId) {
        return;
      }

      drag = null;
      card.style.transition = '';
      card.style.transform = '';
    };

    // The long press menu would cancel the drag halfway.
    const blockLongPressMenu = (event: Event) => event.preventDefault();

    area.addEventListener('contextmenu', blockLongPressMenu);
    area.addEventListener('pointerdown', startDrag);
    area.addEventListener('lostpointercapture', endDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointermove', move);

    return () => {
      area.removeEventListener('contextmenu', blockLongPressMenu);
      area.removeEventListener('pointerdown', startDrag);
      area.removeEventListener('lostpointercapture', endDrag);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('pointermove', move);
    };
  }, [isStill]);

  return cardRef;
};
