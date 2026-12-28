import type { Canvas } from '@napi-rs/canvas';
import path from 'path';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';

import { ApiError } from '../../errors/ApiError';
import { createWhiteCanvas, encodeToFit, SHARPEST_PIXELS } from './pictures';
import { PageRange } from './readableFormat';

export interface PdfPages {
  pageCount: number;
  lastShownPage: number;
  // Either the text of some pages, or one scanned page as JPEG cuts from top to bottom.
  text?: string;
  pictures?: Buffer[];
}

const MAX_PAGES_PER_READ = 30;
const MAX_TEXT_LENGTH = 100_000;
// A scan can still carry a few typed characters, like a stamp or a page number.
const MIN_TEXT_OF_TYPED_PAGE = 40;
const MIN_GAP_IN_LINE_HEIGHTS = 0.2;
const DARKEST_BLANK_VALUE = 250;
// pdf.js needs about twice the memory of a photo to unpack a scan of the same size.
const MAX_SCAN_PIXELS = 13_000_000;

const assetFolder = (name: string) =>
  `${path.join(path.dirname(require.resolve('pdfjs-dist/package.json')), name)}/`;

export const readPdfPages = async (
  buffer: Buffer,
  range: PageRange | undefined,
  maxPictureBytes: number
): Promise<PdfPages> => {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({
    data: new Uint8Array(buffer),
    cMapUrl: assetFolder('cmaps'),
    cMapPacked: true,
    standardFontDataUrl: assetFolder('standard_fonts'),
    wasmUrl: assetFolder('wasm'),
    maxImageSize: MAX_SCAN_PIXELS,
    verbosity: 0,
  });

  try {
    return await readPages(await task.promise.catch(rejectUnreadable), range, maxPictureBytes);
  } finally {
    await task.destroy();
  }
};

const rejectUnreadable = (error: unknown): never => {
  const isLocked = error instanceof Error && error.name === 'PasswordException';

  throw ApiError.badRequest(
    isLocked ? 'This PDF is locked with a password.' : 'This PDF is damaged and could not be read.'
  );
};

const readPages = async (
  pdf: PDFDocumentProxy,
  range: PageRange | undefined,
  maxPictureBytes: number
): Promise<PdfPages> => {
  const pageCount = pdf.numPages;
  const first = range?.first ?? 1;

  if (first > pageCount) {
    throw ApiError.badRequest(`This PDF has ${pageCount} pages.`);
  }

  const last = Math.min(range?.last ?? pageCount, pageCount, first + MAX_PAGES_PER_READ - 1);
  const texts: string[] = [];
  let length = 0;

  for (let number = first; number <= last; number++) {
    const page = await pdf.getPage(number);
    const text = await readText(page);
    const isScan = text.replace(/\s/g, '').length < MIN_TEXT_OF_TYPED_PAGE;

    if (isScan && texts.length === 0) {
      return { pageCount, lastShownPage: number, pictures: await drawPage(page, maxPictureBytes) };
    }

    if (isScan || (texts.length > 0 && length + text.length > MAX_TEXT_LENGTH)) {
      break;
    }

    texts.push(`--- Page ${number} ---\n${text.slice(0, MAX_TEXT_LENGTH)}`);
    length += text.length;
  }

  return { pageCount, lastShownPage: first + texts.length - 1, text: texts.join('\n\n') };
};

const readText = async (page: PDFPageProxy) => {
  const { items } = await page.getTextContent();

  return joinItems(items.filter((item): item is TextItem => 'str' in item)).trim();
};

const drawPage = async (page: PDFPageProxy, maxBytes: number) => {
  const { width, height } = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.sqrt(SHARPEST_PIXELS / (width * height)) });
  const canvas = createWhiteCanvas(viewport.width, viewport.height);
  await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;

  // pdf.js leaves out a picture over the limit without an error, which would pass for an empty page.
  if (isBlank(canvas)) {
    throw ApiError.badRequest('This page is blank, or its picture is too large to open here.');
  }

  return encodeToFit(canvas, maxBytes);
};

const isBlank = (canvas: Canvas) => {
  const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);

  return data.every(value => value > DARKEST_BLANK_VALUE);
};

// Prices in a table stand apart on the page but arrive as neighbours, and joining them would turn
// "1" and "15.20" into "115.20".
const joinItems = (items: TextItem[]) =>
  items.reduce((text, item, index) => {
    const previous = items[index - 1];
    const separator = previous && isApart(previous, item) ? '  ' : '';

    return `${text}${separator}${item.str}${item.hasEOL ? '\n' : ''}`;
  }, '');

const isApart = (previous: TextItem, item: TextItem) => {
  if (previous.hasEOL || !previous.str.trim() || !item.str.trim()) {
    return false;
  }

  const [previousStart, start] = [previous.transform[4], item.transform[4]];
  // Right-to-left text places the next item on the left.
  const gap = Math.max(
    start - (previousStart + previous.width),
    previousStart - (start + item.width)
  );

  return gap > MIN_GAP_IN_LINE_HEIGHTS * item.height;
};
