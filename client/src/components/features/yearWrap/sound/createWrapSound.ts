import { createHarp, Harp } from '@/components/features/yearWrap/sound/createHarp';

export interface WrapSound extends Harp {
  turn: (isOn: boolean) => void;
  dispose: () => void;
}

/** Silent until it is turned on, and in browsers that cannot play it. */
export const createWrapSound = (): WrapSound => {
  let context: AudioContext | null = null;
  let harp: Harp | null = null;
  let isOn = false;
  const listening = new AbortController();

  const resume = () => {
    // An iPhone also stops it for a call, in a state of its own.
    if (isOn && context && context.state !== 'running' && !document.hidden) {
      context.resume().catch(() => undefined);
    }
  };

  // Browsers start sound only from a tap, so a refused start is tried again on the next one.
  ['pointerup', 'click', 'keydown'].forEach(event =>
    window.addEventListener(event, resume, { capture: true, signal: listening.signal })
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        context?.suspend().catch(() => undefined);
      } else {
        resume();
      }
    },
    { signal: listening.signal }
  );

  const getHarp = () => (isOn && context?.state === 'running' ? harp : null);

  return {
    turn: value => {
      isOn = value;

      if (isOn && !context && typeof AudioContext !== 'undefined') {
        context = new AudioContext();
        harp = createHarp(context);
      }

      if (isOn) {
        resume();
      } else {
        context?.suspend().catch(() => undefined);
      }
    },
    pluck: (level, options) => getHarp()?.pluck(level, options),
    bass: (root, gain) => getHarp()?.bass(root, gain),
    boom: pan => getHarp()?.boom(pan),
    dispose: () => {
      listening.abort();
      context?.close().catch(() => undefined);
      context = null;
    },
  };
};
