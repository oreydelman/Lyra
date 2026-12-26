import lyraIcon from '@/assets/lyraIcon.webp';
import { NOTE_HEIGHT, NOTE_WIDTH } from '@/components/features/yearWrap/engraving';
import {
  drawShareCard,
  SHARE_FONT,
  ShareCard,
} from '@/components/features/yearWrap/share/drawShareCard';

const FONT_WEIGHTS = [500, 700, 800];

export const createShareImage = async (card: Omit<ShareCard, 'logo'>): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  await paintShareCard(canvas, card);

  return toPng(canvas);
};

export const paintShareCard = async (
  canvas: HTMLCanvasElement,
  card: Omit<ShareCard, 'logo'>
): Promise<void> => {
  const [logo] = await Promise.all([loadLogo(), loadFonts(card)]);
  canvas.width = NOTE_WIDTH;
  canvas.height = NOTE_HEIGHT;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('This browser cannot draw pictures');
  }

  drawShareCard(context, { ...card, logo });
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
const loadFonts = ({ title, subtitle, lines }: Omit<ShareCard, 'logo'>) => {
  const text = [title, subtitle, ...lines.flatMap(({ label, value }) => [label, value])].join('');

  return Promise.all(
    FONT_WEIGHTS.map(weight =>
      document.fonts.load(`${weight} 40px ${SHARE_FONT}`, text).catch(() => [])
    )
  );
};
