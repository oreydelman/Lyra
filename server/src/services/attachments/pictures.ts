import type { Canvas, Image } from '@napi-rs/canvas';
import { createCanvas, loadImage } from '@napi-rs/canvas';

import { ApiError } from '../../errors/ApiError';
import { readImageSize } from './imageSize';

const MAX_PHOTO_PIXELS = 24_000_000;

// Tried from the sharpest down, in pixels rather than side length so a long receipt keeps its width.
// Small print survives strong compression better than fewer pixels.
const TARGET_PIXELS = [2_400_000, 1_700_000, 1_100_000, 750_000, 480_000];
const QUALITIES = [75, 60, 45];

// Claude scales a picture by its long side, so a long receipt is sent as a stack of cuts instead.
const MAX_HEIGHT_TO_WIDTH = 2;
const CUT_HEIGHT_TO_WIDTH = 1.5;
// A line of text that falls on a cut is whole in one of the two.
const CUT_OVERLAP = 0.05;

export const SHARPEST_PIXELS = TARGET_PIXELS[0];

export const shrinkPicture = async (buffer: Buffer, maxBytes: number): Promise<Buffer[]> => {
  const size = readImageSize(buffer);

  if (!size) {
    throw ApiError.badRequest('This picture is damaged and could not be opened.');
  }

  if (size.width * size.height > MAX_PHOTO_PIXELS) {
    throw ApiError.badRequest('This picture is too large to open here.');
  }

  const image = await loadImage(buffer).catch(() => {
    throw ApiError.badRequest('This picture is damaged and could not be opened.');
  });

  return encodeToFit(redraw(image, SHARPEST_PIXELS), maxBytes);
};

// The cuts of one picture from top to bottom, together within the limit.
export const encodeToFit = async (sharpest: Canvas, maxBytes: number): Promise<Buffer[]> => {
  let canvas = sharpest;

  for (const pixels of TARGET_PIXELS) {
    canvas = redraw(canvas, pixels);
    const cuts = cutIfLong(canvas);

    for (const quality of QUALITIES) {
      const encoded = await Promise.all(cuts.map(cut => cut.encode('jpeg', quality)));

      if (encoded.reduce((total, { length }) => total + length, 0) <= maxBytes) {
        return encoded;
      }
    }
  }

  throw ApiError.badRequest('This picture has too much detail to open here.');
};

const cutIfLong = (canvas: Canvas): Canvas[] => {
  if (canvas.height <= canvas.width * MAX_HEIGHT_TO_WIDTH) {
    return [canvas];
  }

  const step = canvas.width * CUT_HEIGHT_TO_WIDTH;
  const count = Math.ceil(canvas.height / step);

  return Array.from({ length: count }, (_, index) => {
    const top = Math.max(0, index * step - step * CUT_OVERLAP);
    const cut = createWhiteCanvas(canvas.width, Math.min((index + 1) * step, canvas.height) - top);
    cut.getContext('2d').drawImage(canvas, 0, -top);

    return cut;
  });
};

const redraw = (source: Canvas | Image, maxPixels: number): Canvas => {
  const scale = Math.min(1, Math.sqrt(maxPixels / (source.width * source.height)));
  const canvas = createWhiteCanvas(source.width * scale, source.height * scale);
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);

  return canvas;
};

// JPEG has no transparency, which would otherwise turn black.
export const createWhiteCanvas = (width: number, height: number): Canvas => {
  const canvas = createCanvas(Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);

  return canvas;
};
