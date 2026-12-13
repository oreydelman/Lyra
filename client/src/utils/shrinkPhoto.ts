import { replaceExtension } from '@/utils/fileNames';

const SMALL_ENOUGH_BYTES = 500 * 1024;
const MAX_PIXELS = 4_000_000;
// Long receipts are tall and narrow, so their width must not shrink below readable text.
const MIN_SHORT_SIDE = 1200;
const JPEG_QUALITY = 0.82;

export const shrinkPhoto = async (file: File): Promise<File> => {
  if (!file.type.startsWith('image/') || file.size <= SMALL_ENOUGH_BYTES) {
    return file;
  }

  // Shrinking only saves space, so a photo the browser can't redraw is uploaded as it is.
  const shrunk = await redrawAsJpeg(file).catch(() => null);

  if (!shrunk || shrunk.size >= file.size) {
    return file;
  }

  return new File([shrunk], replaceExtension(file.name, 'jpg'), { type: 'image/jpeg' });
};

const redrawAsJpeg = async (file: File) => {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = findScale(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');

  if (!context) {
    return null;
  }

  // JPEG has no transparency, which would otherwise turn black.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
};

const findScale = (width: number, height: number) => {
  const areaScale = Math.sqrt(MAX_PIXELS / (width * height));
  const readableScale = MIN_SHORT_SIDE / Math.min(width, height);

  return Math.min(1, Math.max(areaScale, readableScale));
};
