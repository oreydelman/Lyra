import { AttachmentMimeType } from '@lyra/shared';

import { convertInOwnProcess } from './fileConverter';
import { MAX_PICTURE_BYTES, PageRange, ReadableFile, toPicturePart } from './readableFormat';

// Claude's apps drop PDF files that a tool returns, so a PDF is turned into text or a picture.
export const toReadableFile = async (
  buffer: Buffer,
  mime: AttachmentMimeType,
  pages?: PageRange
): Promise<ReadableFile> => {
  const isSmallPicture = mime !== 'application/pdf' && buffer.length <= MAX_PICTURE_BYTES;

  return isSmallPicture
    ? { about: {}, parts: [toPicturePart(buffer, mime)] }
    : convertInOwnProcess({ buffer, mime, pages });
};
