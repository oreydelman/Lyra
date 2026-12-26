import type { WrapPattern } from '@lyra/shared';

import {
  buildRosette,
  buildWaves,
  NOTE_HEIGHT,
  NOTE_WIDTH,
  ROSETTE_SIZE,
} from '@/components/features/yearWrap/engraving';
import { NOTE_INKS } from '@/components/features/yearWrap/inks';

export interface ShareCardLine {
  label: string;
  value: string;
}

export interface ShareCard {
  title: string;
  subtitle: string;
  lines: ShareCardLine[];
  pattern: WrapPattern;
  address: string;
  isRtl: boolean;
  logo: CanvasImageSource | null;
}

export const SHARE_FONT = '"Nunito", "Heebo", sans-serif';

const { paper, ink, line, lineEnd } = NOTE_INKS.violet;
const MARGIN = 88;
const TEXT_WIDTH = NOTE_WIDTH - MARGIN * 2;
const ROSETTE = { size: 1240, fromStart: 0.62, y: 560 };
const TITLE = { size: 330, smallest: 130, aboveSubtitle: 104 };
const SUBTITLE = { size: 52, aboveLines: 62 };
const LINES = { bottom: 1672, height: 112, labelSize: 40, valueSize: 54, smallestValue: 34 };
// Instagram and TikTok cover the bottom of a story with their own buttons.
const ADDRESS_Y = 1772;
const LOGO_SIZE = 64;
const HATCH = { gap: 9, thickness: 6 };

/** Paints the note at 1080x1920, the size of an Instagram or TikTok story. */
export const drawShareCard = (context: CanvasRenderingContext2D, card: ShareCard) => {
  context.fillStyle = paper;
  context.fillRect(0, 0, NOTE_WIDTH, NOTE_HEIGHT);
  context.direction = card.isRtl ? 'rtl' : 'ltr';
  context.textBaseline = 'alphabetic';

  // The text stands on the bottom of the note, so fewer lines uncover more of the engraving.
  const linesTop = LINES.bottom - card.lines.length * LINES.height;

  drawWaves(context, card.pattern);
  drawRosette(context, card);
  drawPaperUnderText(context, linesTop);
  drawTitle(context, card, linesTop);
  card.lines.forEach((row, index) =>
    drawLine(context, row, linesTop + index * LINES.height, card.isRtl)
  );
  drawAddress(context, card);
};

const drawWaves = (context: CanvasRenderingContext2D, pattern: WrapPattern) => {
  context.save();
  context.strokeStyle = line;
  context.globalAlpha = 0.3;
  context.lineWidth = 1.4;
  context.stroke(new Path2D(buildWaves(pattern)));
  context.restore();
};

const drawRosette = (context: CanvasRenderingContext2D, { pattern, isRtl }: ShareCard) => {
  const centerX = NOTE_WIDTH * (isRtl ? 1 - ROSETTE.fromStart : ROSETTE.fromStart);
  const scale = ROSETTE.size / ROSETTE_SIZE;

  context.save();
  context.translate(centerX - ROSETTE.size / 2, ROSETTE.y - ROSETTE.size / 2);
  context.scale(scale, scale);
  const drift = context.createLinearGradient(0, 0, ROSETTE_SIZE, ROSETTE_SIZE);
  drift.addColorStop(0.2, line);
  drift.addColorStop(0.95, lineEnd);
  context.strokeStyle = drift;
  buildRosette(pattern).forEach(ring => {
    if (ring.isBusiest) {
      context.save();
      context.globalAlpha = 0.24;
      context.lineWidth = ring.thickness;
      context.beginPath();
      context.arc(ROSETTE_SIZE / 2, ROSETTE_SIZE / 2, ring.radius, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }

    context.lineWidth = ring.isBusiest ? 2 : 1.3;
    context.stroke(new Path2D(ring.path));
  });
  context.restore();
};

const drawPaperUnderText = (context: CanvasRenderingContext2D, linesTop: number) => {
  const top = linesTop - 480;
  const fade = context.createLinearGradient(0, top, 0, linesTop - 60);
  fade.addColorStop(0, `${paper}00`);
  fade.addColorStop(1, `${paper}F2`);
  context.fillStyle = fade;
  context.fillRect(0, top, NOTE_WIDTH, NOTE_HEIGHT - top);
};

const drawTitle = (
  context: CanvasRenderingContext2D,
  { title, subtitle, isRtl }: ShareCard,
  linesTop: number
) => {
  const subtitleY = linesTop - SUBTITLE.aboveLines;

  context.textAlign = 'start';
  context.fillStyle = toHatch(context);
  setFont(context, 800, fitText(context, title, TITLE.size, TITLE.smallest, TEXT_WIDTH));
  context.fillText(title, toStart(isRtl), subtitleY - TITLE.aboveSubtitle);

  context.fillStyle = ink;
  setFont(context, 700, SUBTITLE.size);
  context.fillText(subtitle, toStart(isRtl), subtitleY);
};

const drawLine = (
  context: CanvasRenderingContext2D,
  { label, value }: ShareCardLine,
  top: number,
  isRtl: boolean
) => {
  const baseline = top + LINES.height * 0.66;

  context.save();
  context.globalAlpha = 0.45;
  context.fillStyle = line;
  context.fillRect(MARGIN, top, TEXT_WIDTH, 2);
  context.restore();

  context.fillStyle = ink;
  context.textAlign = 'start';
  setFont(context, 500, LINES.labelSize);
  context.fillText(label, toStart(isRtl), baseline);
  const roomForValue = TEXT_WIDTH - context.measureText(label).width - MARGIN / 2;

  context.textAlign = 'end';
  setFont(
    context,
    800,
    fitText(context, value, LINES.valueSize, LINES.smallestValue, roomForValue)
  );
  context.fillText(value, toEnd(isRtl), baseline, roomForValue);
};

const drawAddress = (context: CanvasRenderingContext2D, { address, logo, isRtl }: ShareCard) => {
  const start = toStart(isRtl);

  if (logo) {
    context.drawImage(
      logo,
      isRtl ? start - LOGO_SIZE : start,
      ADDRESS_Y - LOGO_SIZE * 0.72,
      LOGO_SIZE,
      LOGO_SIZE
    );
  }

  const besideLogo = logo ? LOGO_SIZE + 20 : 0;
  context.fillStyle = ink;
  context.textAlign = 'start';
  setFont(context, 700, 40);
  context.fillText(address, isRtl ? start - besideLogo : start + besideLogo, ADDRESS_Y);
};

/** Fine horizontal lines inside the digits, the way a note prints its value. */
const toHatch = (context: CanvasRenderingContext2D): CanvasPattern | string => {
  const tile = document.createElement('canvas');
  tile.width = HATCH.gap;
  tile.height = HATCH.gap;
  const tileContext = tile.getContext('2d');

  if (!tileContext) {
    return ink;
  }

  tileContext.fillStyle = line;
  tileContext.fillRect(0, 0, HATCH.gap, HATCH.gap);
  tileContext.fillStyle = ink;
  tileContext.fillRect(0, 0, HATCH.gap, HATCH.thickness);

  return context.createPattern(tile, 'repeat') ?? ink;
};

const fitText = (
  context: CanvasRenderingContext2D,
  text: string,
  size: number,
  smallest: number,
  room: number
): number => {
  setFont(context, 800, size);
  const width = context.measureText(text).width;

  return width <= room ? size : Math.max(smallest, Math.floor((size * room) / width));
};

const setFont = (context: CanvasRenderingContext2D, weight: number, size: number) => {
  context.font = `${weight} ${size}px ${SHARE_FONT}`;
};

const toStart = (isRtl: boolean) => (isRtl ? NOTE_WIDTH - MARGIN : MARGIN);

const toEnd = (isRtl: boolean) => (isRtl ? MARGIN : NOTE_WIDTH - MARGIN);
