import type { ReadyWrap } from '@lyra/shared';

import { buildSceneData } from '@/components/features/yearWrap/scene/sceneData';

/** The strips of one wrap, drawn once and used under any text. */
export interface PictureArt {
  title: HTMLCanvasElement;
  days: HTMLCanvasElement;
}

export const TITLE_ART = { width: 1080, height: 760 };
export const DAYS_ART = { width: 1080, height: 660 };

const NO_ROOM_TAKEN = { top: 0, bottom: 0 };

const drawn = new WeakMap<ReadyWrap, Promise<PictureArt | null>>();

/** Null when the browser has no 3D. Ask for it early: drawing takes a moment. */
export const getPictureArt = (
  wrap: ReadyWrap,
  locale: string,
  isRtl: boolean
): Promise<PictureArt | null> => {
  const known = drawn.get(wrap);

  if (known) {
    return known;
  }

  const art = drawPictureArt(wrap, locale, isRtl).catch(() => null);
  drawn.set(wrap, art);

  return art;
};

const drawPictureArt = async (
  wrap: ReadyWrap,
  locale: string,
  isRtl: boolean
): Promise<PictureArt> => {
  const { createYearScene } = await import('@/components/features/yearWrap/scene/createYearScene');
  const canvas = document.createElement('canvas');
  const scene = createYearScene({
    canvas,
    data: buildSceneData(wrap, locale, isRtl),
    isStill: true,
    isOnDark: true,
  });

  try {
    scene.drawStill('title', TITLE_ART.width, TITLE_ART.height, NO_ROOM_TAKEN);
    const title = copyCanvas(canvas);
    scene.drawStill('timeline', DAYS_ART.width, DAYS_ART.height, NO_ROOM_TAKEN);

    return { title, days: copyCanvas(canvas) };
  } finally {
    scene.dispose();
  }
};

const copyCanvas = (from: HTMLCanvasElement): HTMLCanvasElement => {
  const copy = document.createElement('canvas');
  copy.width = from.width;
  copy.height = from.height;
  copy.getContext('2d')?.drawImage(from, 0, 0);

  return copy;
};
