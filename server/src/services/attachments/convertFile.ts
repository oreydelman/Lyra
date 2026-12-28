import { AttachmentMimeType } from '@lyra/shared';

import { readPdfPages } from './pdfPages';
import { shrinkPicture } from './pictures';
import { MAX_PICTURE_BYTES, PageRange, ReadableFile, toPicturePart } from './readableFormat';

// Runs only in the converter process: see fileConverter.ts.
export const convertFile = (
  buffer: Buffer,
  mime: AttachmentMimeType,
  pages?: PageRange
): Promise<ReadableFile> =>
  mime === 'application/pdf' ? convertPdf(buffer, pages) : convertPicture(buffer);

const convertPicture = async (buffer: Buffer): Promise<ReadableFile> => {
  const cuts = await shrinkPicture(buffer, MAX_PICTURE_BYTES);

  return { about: { isReducedCopy: true, ...describeCuts(cuts) }, parts: cuts.map(toJpegPart) };
};

const toJpegPart = (cut: Buffer) => toPicturePart(cut, 'image/jpeg');

const describeCuts = (cuts: Buffer[]) =>
  cuts.length > 1 ? { picturesFromTopToBottom: cuts.length } : {};

const convertPdf = async (buffer: Buffer, range?: PageRange): Promise<ReadableFile> => {
  const { pageCount, lastShownPage, text, pictures } = await readPdfPages(
    buffer,
    range,
    MAX_PICTURE_BYTES
  );

  return {
    about: {
      pageCount,
      lastShownPage,
      nextPage: lastShownPage < pageCount ? lastShownPage + 1 : undefined,
      ...describeCuts(pictures ?? []),
    },
    parts: pictures?.map(toJpegPart) ?? [{ type: 'text', text: text ?? '' }],
  };
};
