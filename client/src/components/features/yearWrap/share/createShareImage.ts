import lyraIcon from '@/assets/lyraIcon.webp';
import { drawShareCard, SHARE_FONT } from '@/components/features/yearWrap/share/drawShareCard';
import { getPictureArt } from '@/components/features/yearWrap/share/getPictureArt';
import type { SharePicture } from '@/components/features/yearWrap/share/toSharePicture';
import { PICTURE_SIZE } from '@/components/features/yearWrap/styles';

const FONT_WEIGHTS = [500, 700, 800];

export const createShareImage = async (picture: SharePicture): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  await paintSharePicture(canvas, picture);

  return toPng(canvas);
};

export const paintSharePicture = async (
  canvas: HTMLCanvasElement,
  { wrap, locale, ...card }: SharePicture
): Promise<void> => {
  const [logo, art] = await Promise.all([
    loadLogo(),
    getPictureArt(wrap, locale, card.isRtl),
    loadFonts(card),
  ]);
  canvas.width = PICTURE_SIZE.width;
  canvas.height = PICTURE_SIZE.height;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('This browser cannot draw pictures');
  }

  drawShareCard(context, { ...card, logo, art });
};

const toPng = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new Error('The picture came out empty'))),
      'image/png'
    );
  });

const loadLogo = async (): Promise<HTMLImageElement | null> => {
  const image = new Image();
  image.src = lyraIcon;

  // The address is still printed without it.
  return image.decode().then(
    () => image,
    () => null
  );
};

// A canvas draws with whatever is loaded at that moment, so the letters on the card are asked for first.
const loadFonts = ({
  title,
  subtitle,
  lines,
}: Pick<SharePicture, 'title' | 'subtitle' | 'lines'>) => {
  const text = [title, subtitle, ...lines.flatMap(({ label, value }) => [label, value])].join('');

  return Promise.all(
    FONT_WEIGHTS.map(weight =>
      document.fonts.load(`${weight} 40px ${SHARE_FONT}`, text).catch(() => [])
    )
  );
};
