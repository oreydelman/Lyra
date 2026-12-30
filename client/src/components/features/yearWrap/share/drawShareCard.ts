import type { WrapDay } from '@lyra/shared';

import type { PictureArt } from '@/components/features/yearWrap/share/getPictureArt';
import { NUMBER_FONT, PICTURE_SIZE, WRAP_COLORS } from '@/components/features/yearWrap/styles';

export interface ShareCardLine {
  label: string;
  value: string;
}

export interface ShareCard {
  title: string;
  /** A whole year is written by the strips themselves, so its title is not repeated as text. */
  isYear: boolean;
  subtitle: string;
  lines: ShareCardLine[];
  days: WrapDay[];
  address: string;
  isRtl: boolean;
  logo: CanvasImageSource | null;
  art: PictureArt | null;
}

export const SHARE_FONT = NUMBER_FONT;

const { width: WIDTH, height: HEIGHT } = PICTURE_SIZE;
const MARGIN = 88;
const TEXT_WIDTH = WIDTH - MARGIN * 2;
const ART = { titleTop: -70, daysTop: 530 };
const FADE = { height: 200, aboveText: 90 };
const PLAIN_BARS = { bottom: 1180, height: 360 };
const PLAIN_TITLE_SIZE = 330;
const SUBTITLE = { size: 84, smallest: 52, aboveLines: 58 };
const TITLE = { size: 52, aboveSubtitle: 104 };
const LINES = { bottom: 1672, height: 108, labelSize: 42, valueSize: 54, smallestValue: 34 };
// Instagram and TikTok cover the bottom of a story with their own buttons.
const ADDRESS_Y = 1772;
const LOGO_SIZE = 64;

/** Paints the picture at 1080x1920, the size of an Instagram or TikTok story. */
export const drawShareCard = (context: CanvasRenderingContext2D, card: ShareCard) => {
  context.fillStyle = WRAP_COLORS.background;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.direction = card.isRtl ? 'rtl' : 'ltr';
  context.textBaseline = 'alphabetic';

  if (card.art) {
    drawArt(context, card.art);
  } else {
    drawPlainArt(context, card);
  }

  const linesTop = LINES.bottom - card.lines.length * LINES.height;
  drawTitle(context, card, linesTop);
  card.lines.forEach((line, index) =>
    drawLine(context, line, linesTop + index * LINES.height, card.isRtl)
  );
  drawAddress(context, card);
};

const drawArt = (context: CanvasRenderingContext2D, { title, days }: PictureArt) => {
  context.drawImage(days, 0, ART.daysTop);
  context.drawImage(title, 0, ART.titleTop);
};

/** For browsers without 3D: the same year, as flat bars. */
const drawPlainArt = (context: CanvasRenderingContext2D, { title, days, isRtl }: ShareCard) => {
  context.fillStyle = WRAP_COLORS.title;
  context.textAlign = 'center';
  setFont(context, 800, fitText(context, title, PLAIN_TITLE_SIZE, SUBTITLE.size, TEXT_WIDTH));
  context.fillText(title, WIDTH / 2, ART.titleTop + 480);

  const largest = Math.max(...days.map(({ total }) => total));
  const step = TEXT_WIDTH / days.length;
  context.fillStyle = WRAP_COLORS.accent;
  days.forEach(({ total }, index) => {
    const height = (total / largest) ** 0.6 * PLAIN_BARS.height;
    const fromStart = MARGIN + index * step;
    const left = isRtl ? WIDTH - fromStart - step : fromStart;
    context.fillRect(left, PLAIN_BARS.bottom - height, step * 0.7, height);
  });
};

const drawTitle = (
  context: CanvasRenderingContext2D,
  { title, subtitle, isYear, isRtl }: ShareCard,
  linesTop: number
) => {
  const subtitleY = linesTop - SUBTITLE.aboveLines;
  const fadeEnd = subtitleY - FADE.aboveText - (isYear ? 0 : TITLE.aboveSubtitle);
  const fade = context.createLinearGradient(0, fadeEnd - FADE.height, 0, fadeEnd);
  fade.addColorStop(0, `${WRAP_COLORS.background}00`);
  fade.addColorStop(1, WRAP_COLORS.background);
  context.fillStyle = fade;
  context.fillRect(0, fadeEnd - FADE.height, WIDTH, HEIGHT);

  context.textAlign = 'start';
  context.fillStyle = WRAP_COLORS.title;
  setFont(context, 800, fitText(context, subtitle, SUBTITLE.size, SUBTITLE.smallest, TEXT_WIDTH));
  context.fillText(subtitle, toStart(isRtl), subtitleY);

  if (!isYear) {
    context.fillStyle = WRAP_COLORS.accentText;
    setFont(context, 700, TITLE.size);
    context.fillText(title, toStart(isRtl), subtitleY - TITLE.aboveSubtitle, TEXT_WIDTH);
  }
};

const drawLine = (
  context: CanvasRenderingContext2D,
  { label, value }: ShareCardLine,
  top: number,
  isRtl: boolean
) => {
  const baseline = top + LINES.height * 0.66;

  context.fillStyle = WRAP_COLORS.line;
  context.fillRect(MARGIN, top, TEXT_WIDTH, 2);

  context.fillStyle = WRAP_COLORS.text;
  context.textAlign = 'start';
  setFont(context, 500, LINES.labelSize);
  context.fillText(label, toStart(isRtl), baseline);
  const roomForValue = TEXT_WIDTH - context.measureText(label).width - MARGIN / 2;

  context.fillStyle = WRAP_COLORS.fact;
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
  context.fillStyle = WRAP_COLORS.title;
  context.textAlign = 'start';
  setFont(context, 700, 40);
  context.fillText(address, isRtl ? start - besideLogo : start + besideLogo, ADDRESS_Y);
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

const toStart = (isRtl: boolean) => (isRtl ? WIDTH - MARGIN : MARGIN);

const toEnd = (isRtl: boolean) => (isRtl ? MARGIN : WIDTH - MARGIN);
