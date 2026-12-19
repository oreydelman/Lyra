export type DemoEventId =
  | 'salary'
  | 'furniture'
  | 'visa'
  | 'mastercard'
  | 'rent'
  | 'electricity'
  | 'loan'
  | 'arnona';

export interface DemoEvent {
  id: DemoEventId;
  amount: number;
  landAtMs: number;
  flightMs: number;
}

export interface HeroFrame {
  balance: number;
  landedCount: number;
  isFinished: boolean;
  dropLevel: number;
  salaryGlow: number;
  isNegative: boolean;
  shakeX: number;
  bumpY: number;
  flightProgress: (number | null)[];
}

// Illustrative numbers, identical on every play: the story has to read the same way each time.
export const DEMO_START_BALANCE = 1450;

export const DEMO_EVENTS: readonly DemoEvent[] = [
  { id: 'salary', amount: 12000, landAtMs: 500, flightMs: 900 },
  { id: 'furniture', amount: -3900, landAtMs: 1900, flightMs: 750 },
  { id: 'visa', amount: -2770, landAtMs: 3000, flightMs: 600 },
  { id: 'mastercard', amount: -1990, landAtMs: 3800, flightMs: 500 },
  { id: 'rent', amount: -3500, landAtMs: 4450, flightMs: 420 },
  { id: 'electricity', amount: -420, landAtMs: 5000, flightMs: 380 },
  { id: 'loan', amount: -900, landAtMs: 5450, flightMs: 350 },
  { id: 'arnona', amount: -610, landAtMs: 5800, flightMs: 320 },
];

export const BALANCE_TWEEN_MS = 400;
export const ENDING_AT_MS = 6300;
export const TIMELINE_START_MS = Math.min(...DEMO_EVENTS.map(event => event.landAtMs - event.flightMs));
export const FINAL_BALANCE = DEMO_EVENTS.reduce((sum, event) => sum + event.amount, DEMO_START_BALANCE);

const SHAKE_MS = 500;
const SHAKE_CYCLES = 3;
const SHAKE_AMPLITUDE_PX = 5;
const BUMP_MS = 240;
const BUMP_MIN_PX = 1.2;
const BUMP_MAX_PX = 3.2;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

const inverseEaseOutCubic = (eased: number) => 1 - Math.cbrt(1 - eased);

const getTweenProgress = (event: DemoEvent, timeMs: number) =>
  easeOutCubic(clamp01((timeMs - event.landAtMs) / BALANCE_TWEEN_MS));

const TOTAL_CHARGES = DEMO_EVENTS.filter(event => event.amount < 0).reduce(
  (sum, event) => sum - event.amount,
  0,
);

const findZeroCrossingMs = () => {
  let balanceBefore = DEMO_START_BALANCE;

  for (const event of DEMO_EVENTS) {
    const balanceAfter = balanceBefore + event.amount;

    if (balanceBefore >= 0 && balanceAfter < 0) {
      const easedShare = balanceBefore / -event.amount;

      return event.landAtMs + inverseEaseOutCubic(easedShare) * BALANCE_TWEEN_MS;
    }

    balanceBefore = balanceAfter;
  }

  return Number.POSITIVE_INFINITY;
};

const ZERO_CROSSING_MS = findZeroCrossingMs();

const getBalance = (timeMs: number) =>
  DEMO_EVENTS.reduce(
    (balance, event) => balance + event.amount * getTweenProgress(event, timeMs),
    DEMO_START_BALANCE,
  );

const getDropLevel = (timeMs: number) => {
  const charged = DEMO_EVENTS.filter(event => event.amount < 0).reduce(
    (sum, event) => sum - event.amount * getTweenProgress(event, timeMs),
    0,
  );

  return clamp01(charged / TOTAL_CHARGES);
};

const getShakeX = (timeMs: number) => {
  const progress = (timeMs - ZERO_CROSSING_MS) / SHAKE_MS;

  if (progress < 0 || progress > 1) {
    return 0;
  }

  return Math.sin(progress * Math.PI * 2 * SHAKE_CYCLES) * SHAKE_AMPLITUDE_PX * (1 - progress);
};

const getBumpAmplitude = (eventIndex: number) =>
  BUMP_MIN_PX + ((BUMP_MAX_PX - BUMP_MIN_PX) * eventIndex) / (DEMO_EVENTS.length - 1);

const getBumpY = (timeMs: number) =>
  DEMO_EVENTS.reduce((offset, event, index) => {
    const progress = (timeMs - event.landAtMs) / BUMP_MS;

    if (progress < 0 || progress > 1) {
      return offset;
    }

    return offset + getBumpAmplitude(index) * Math.sin(progress * Math.PI);
  }, 0);

const getFlightProgress = (event: DemoEvent, timeMs: number) => {
  const progress = (timeMs - (event.landAtMs - event.flightMs)) / event.flightMs;

  return progress >= 0 && progress < 1 ? progress : null;
};

export const computeHeroFrame = (timeMs: number): HeroFrame => {
  const balance = getBalance(timeMs);
  const dropLevel = getDropLevel(timeMs);
  const salaryProgress = getTweenProgress(DEMO_EVENTS[0], timeMs);

  return {
    balance,
    landedCount: DEMO_EVENTS.filter(event => event.landAtMs <= timeMs).length,
    isFinished: timeMs >= ENDING_AT_MS,
    dropLevel,
    salaryGlow: salaryProgress * clamp01(1 - dropLevel * 3),
    isNegative: balance < 0,
    shakeX: getShakeX(timeMs),
    bumpY: getBumpY(timeMs),
    flightProgress: DEMO_EVENTS.map(event => getFlightProgress(event, timeMs)),
  };
};
