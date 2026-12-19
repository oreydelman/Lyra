import { clamp01, easeOutCubic } from '@/pages/Home/HeroSection/HeroPhone/demoTimeline';

export interface Pose {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotateX: number;
  rotateY: number;
}

export interface FlightPath {
  start: Pose;
  end: Pose;
  arcHeight: number;
}

export interface FlightStyle {
  transform: string;
  opacity: number;
  glassOpacity: number;
}

export const PHONE = {
  width: 320,
  height: 656,
  radius: 42,
  frame: 3.5,
  screenInset: 11,
  screenRadius: 31,
  depth: 9,
  screenZ: 1,
} as const;

export const SCREEN = {
  width: PHONE.width - PHONE.screenInset * 2,
  height: PHONE.height - PHONE.screenInset * 2,
  paddingX: 14,
  paddingTop: 50,
} as const;

export const BALANCE_CARD_HEIGHT = 112;
export const STRIP_HEIGHT = 40;
export const SCREEN_GAP = 10;
export const LIST_TOP_GAP = 14;

export const ROW_HEIGHT = 46;
export const ROW_STEP = ROW_HEIGHT + 8;

export const LIST = {
  x: PHONE.screenInset + SCREEN.paddingX,
  y: PHONE.screenInset + SCREEN.paddingTop + BALANCE_CARD_HEIGHT + SCREEN_GAP + STRIP_HEIGHT + LIST_TOP_GAP,
  width: SCREEN.width - SCREEN.paddingX * 2,
} as const;

export const STAGE = {
  width: 520,
  topSpace: 80,
  phoneInlineEndOffset: 24,
  visiblePhoneShare: 0.86,
  compactTopSpace: 16,
  compactVisibleRows: 5,
} as const;

export const STAGE_HEIGHT = STAGE.topSpace + PHONE.height * STAGE.visiblePhoneShare;
export const COMPACT_STAGE_HEIGHT =
  STAGE.compactTopSpace + LIST.y + ROW_STEP * STAGE.compactVisibleRows;

const DOCKED_POSE: Pose = {
  x: LIST.x,
  y: LIST.y,
  z: PHONE.screenZ + 0.5,
  scale: 1,
  rotateX: 0,
  rotateY: 0,
};

// The card always comes from the side the text is on, so it never crosses the phone's far edge.
export const getFlightPath = (isCompact: boolean, isRtl: boolean): FlightPath => {
  const towardText = isRtl ? 1 : -1;

  if (isCompact) {
    return {
      start: {
        x: LIST.x + towardText * PHONE.width * 0.95,
        y: LIST.y - 24,
        z: 30,
        scale: 1.05,
        rotateX: 0,
        rotateY: towardText * -8,
      },
      end: DOCKED_POSE,
      arcHeight: 18,
    };
  }

  return {
    start: {
      x: LIST.x + towardText * 165,
      y: -36,
      z: 120,
      scale: 1.15,
      rotateX: 10,
      rotateY: towardText * -12,
    },
    end: DOCKED_POSE,
    arcHeight: 50,
  };
};

const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;

const smoothstep = (from: number, to: number, value: number) => {
  const progress = clamp01((value - from) / (to - from));

  return progress * progress * (3 - 2 * progress);
};

export const getFlightStyle = (progress: number, path: FlightPath): FlightStyle => {
  const eased = easeOutCubic(progress);
  const arcLift = path.arcHeight * 4 * eased * (1 - eased);
  const { start, end } = path;

  const x = lerp(start.x, end.x, eased);
  const y = lerp(start.y, end.y, eased) - arcLift;
  const z = lerp(start.z, end.z, eased);
  const rotateX = lerp(start.rotateX, end.rotateX, eased);
  const rotateY = lerp(start.rotateY, end.rotateY, eased);
  const scale = lerp(start.scale, end.scale, eased);

  return {
    transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`,
    opacity: clamp01(progress / 0.15),
    glassOpacity: 1 - smoothstep(0.65, 1, progress),
  };
};
