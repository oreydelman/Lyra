export const CODE_SWEEP_STEP_MS = 60;
export const CODE_SWEEP_FADE_MS = 250;

const SWEEP_AND_HOLD_MS = 800;
const HOLD_ONLY_MS = 250;

export const waitForCodeSweep = () => {
  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return new Promise<void>(resolve =>
    setTimeout(resolve, isReduced ? HOLD_ONLY_MS : SWEEP_AND_HOLD_MS)
  );
};
