import { MouseEvent, PointerEvent, useRef, useState } from 'react';

import type { YearScene } from '@/components/features/yearWrap/scene/createYearScene';
import type { WrapSound } from '@/components/features/yearWrap/sound/createWrapSound';

interface StepGestures {
  scene: YearScene | null;
  sound: WrapSound;
  isRtl: boolean;
  goBack: () => void;
  goForward: () => void;
  /** Null when a stray tap must not move on. */
  goForwardByTap: (() => void) | null;
}

const CONTROLS = 'button, a, input, label';
const WORDS = '[data-words]';
const BACK_ZONE = 1 / 3;
const SWIPE_STARTS = 8;
const SWIPE_COUNTS = 40;
const REACH = { finger: 22, dragging: 60, mouse: 10 };
const REST_MS = { touch: 1800, mouse: 150 };

const isOn = (event: { target: EventTarget }, selector: string) =>
  event.target instanceof Element && event.target.closest(selector) !== null;

/** Touching a strip shows its day. Anywhere else a tap or a swipe turns the page. */
export const useStepGestures = ({
  scene,
  sound,
  isRtl,
  goBack,
  goForward,
  goForwardByTap,
}: StepGestures) => {
  const swipeFrom = useRef<number | null>(null);
  const isExploring = useRef(false);
  const isHandled = useRef(false);
  const resting = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [dragged, setDragged] = useState(0);

  const releaseAfter = (wait: number) => {
    clearTimeout(resting.current);
    resting.current = setTimeout(() => scene?.release(), wait);
  };

  const touchStrip = (event: PointerEvent, isPressed: boolean, reach: number) => {
    const isTouched =
      (isExploring.current || !isOn(event, `${CONTROLS}, ${WORDS}`)) &&
      Boolean(scene?.touch(event.clientX, event.clientY, isPressed, reach));

    if (isTouched) {
      clearTimeout(resting.current);
    }

    return isTouched;
  };

  const press = (event: PointerEvent<HTMLElement>) => {
    isHandled.current = false;

    if (isOn(event, CONTROLS)) {
      sound.pluck(0.4, { gain: 0.22 });

      return;
    }

    if (touchStrip(event, true, REACH.finger)) {
      isExploring.current = true;
      isHandled.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);

      return;
    }

    swipeFrom.current = event.clientX;
  };

  const move = (event: PointerEvent<HTMLElement>) => {
    if (isExploring.current) {
      touchStrip(event, false, REACH.dragging);

      return;
    }

    if (swipeFrom.current !== null) {
      const distance = event.clientX - swipeFrom.current;
      setDragged(Math.abs(distance) < SWIPE_STARTS ? 0 : distance);

      return;
    }

    if (event.pointerType === 'mouse' && !touchStrip(event, false, REACH.mouse)) {
      releaseAfter(REST_MS.mouse);
    }
  };

  const letGo = () => {
    swipeFrom.current = null;
    setDragged(0);

    if (isExploring.current) {
      isExploring.current = false;
      releaseAfter(REST_MS.touch);
    }
  };

  const lift = (event: PointerEvent<HTMLElement>) => {
    const distance = swipeFrom.current === null ? 0 : event.clientX - swipeFrom.current;
    letGo();

    if (Math.abs(distance) > SWIPE_COUNTS) {
      isHandled.current = true;
      const isForward = isRtl ? distance > 0 : distance < 0;
      (isForward ? goForward : goBack)();
    }
  };

  const leave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') {
      letGo();
      releaseAfter(REST_MS.mouse);
    }
  };

  const turnPageByTap = (event: MouseEvent<HTMLElement>) => {
    if (isHandled.current || isOn(event, CONTROLS)) {
      isHandled.current = false;

      return;
    }

    const { left, width } = event.currentTarget.getBoundingClientRect();
    const fromLeft = (event.clientX - left) / width;
    const fromStart = isRtl ? 1 - fromLeft : fromLeft;

    if (fromStart < BACK_ZONE) {
      goBack();
    } else {
      goForwardByTap?.();
    }
  };

  return {
    dragged,
    gestures: {
      onPointerDown: press,
      onPointerMove: move,
      onPointerUp: lift,
      onPointerCancel: letGo,
      onPointerLeave: leave,
      onClick: turnPageByTap,
    },
  };
};
