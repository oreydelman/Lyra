import { type RefObject, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import {
  computeHeroFrame,
  DEMO_EVENTS,
  TIMELINE_START_MS,
} from '@/pages/Home/HeroSection/HeroPhone/demoTimeline';
import {
  createEmptyHeroNodes,
  type HeroNodeBinders,
  type HeroNodes,
  writeHeroFrame,
} from '@/pages/Home/HeroSection/HeroPhone/heroNodes';
import { getFlightPath } from '@/pages/Home/HeroSection/HeroPhone/phoneGeometry';
import {
  isCompactViewport,
  observeEachEntrance,
  prefersReducedMotion,
  waitForPageLoad,
} from '@/pages/Home/HeroSection/HeroPhone/playbackEnvironment';

type PlaybackMode = 'static' | 'armed' | 'playing' | 'finished';

interface PlaybackState {
  mode: PlaybackMode;
  landedCount: number;
}

interface HeroPlaybackOptions {
  sectionRef: RefObject<HTMLElement | null>;
  isRtl: boolean;
}

export interface HeroPlayback {
  binders: HeroNodeBinders;
  landedCount: number;
  isAnimated: boolean;
  isFinished: boolean;
  replay: () => void;
}

const VISIBLE_SHARE_TO_START = 0.6;
const MAX_FRAME_MS = 64;

// The first render is the finished story: it is what the prerendered HTML, crawlers and
// reduced-motion visitors see, and hydration has to match it.
const STATIC_STATE: PlaybackState = { mode: 'static', landedCount: DEMO_EVENTS.length };
const ARMED_STATE: PlaybackState = { mode: 'armed', landedCount: 0 };

const createBinders = (nodes: HeroNodes): HeroNodeBinders => ({
  bindNode: key => element => {
    nodes[key] = element;
  },
  bindFlight: index => element => {
    nodes.flights[index] = element;
  },
  bindFlightGlass: index => element => {
    nodes.flightGlass[index] = element;
  },
  bindFlightSolid: index => element => {
    nodes.flightSolid[index] = element;
  },
});

const useHeroPlayback = ({ sectionRef, isRtl }: HeroPlaybackOptions): HeroPlayback => {
  const nodes = useRef<HeroNodes>(createEmptyHeroNodes()).current;
  const binders = useMemo(() => createBinders(nodes), [nodes]);
  const frameIdRef = useRef<number | null>(null);
  const [playback, setPlayback] = useState<PlaybackState>(STATIC_STATE);

  const stopLoop = useCallback(() => {
    if (frameIdRef.current !== null) {
      cancelAnimationFrame(frameIdRef.current);
      frameIdRef.current = null;
    }
  }, []);

  const play = useCallback(() => {
    stopLoop();
    const path = getFlightPath(isCompactViewport(), isRtl);
    let elapsedMs = TIMELINE_START_MS;
    let lastTimestamp: number | null = null;
    let committedLandedCount = -1;

    const tick = (timestamp: number) => {
      if (document.hidden) {
        lastTimestamp = null;
        frameIdRef.current = requestAnimationFrame(tick);

        return;
      }

      elapsedMs += lastTimestamp === null ? 0 : Math.min(MAX_FRAME_MS, timestamp - lastTimestamp);
      lastTimestamp = timestamp;
      const frame = computeHeroFrame(elapsedMs);
      writeHeroFrame(nodes, frame, path);

      if (frame.landedCount !== committedLandedCount || frame.isFinished) {
        committedLandedCount = frame.landedCount;
        // Synchronous so the docked row is painted in the same frame the flying card disappears.
        flushSync(() =>
          setPlayback({
            mode: frame.isFinished ? 'finished' : 'playing',
            landedCount: frame.landedCount,
          }),
        );
      }

      frameIdRef.current = frame.isFinished ? null : requestAnimationFrame(tick);
    };

    frameIdRef.current = requestAnimationFrame(tick);
  }, [isRtl, nodes, stopLoop]);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      return;
    }

    writeHeroFrame(nodes, computeHeroFrame(TIMELINE_START_MS), getFlightPath(false, isRtl));
    setPlayback(ARMED_STATE);
    // Arming happens once on mount; a language switch later must not reset the story.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isAnimated = playback.mode !== 'static';
  const playRef = useRef(play);
  playRef.current = play;

  // `play` is read through a ref: a language switch changes it, and observing again would restart the story.
  useEffect(() => {
    const section = sectionRef.current;

    if (!isAnimated || !section) {
      return;
    }

    let isCancelled = false;
    const stopObserving = observeEachEntrance(section, VISIBLE_SHARE_TO_START, () => {
      void waitForPageLoad().then(() => {
        if (!isCancelled) {
          playRef.current();
        }
      });
    });

    return () => {
      isCancelled = true;
      stopObserving();
    };
  }, [isAnimated, sectionRef]);

  useEffect(() => stopLoop, [stopLoop]);

  const replay = useCallback(() => {
    if (playback.mode === 'static') {
      return;
    }

    play();
  }, [playback.mode, play]);

  return {
    binders,
    landedCount: playback.landedCount,
    isAnimated,
    isFinished: playback.mode === 'static' || playback.mode === 'finished',
    replay,
  };
};

export default useHeroPlayback;
