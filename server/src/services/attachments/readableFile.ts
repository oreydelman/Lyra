import { AttachmentMimeType } from '@lyra/shared';

import { ApiError } from '../../errors/ApiError';

// Claude cuts a tool result at about 150,000 characters, and a picture grows by a third as base64.
const MAX_PICTURE_BYTES = 100_000;

export interface PageRange {
  first: number;
  last: number;
}

type FilePart = { type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string };

export interface ReadableFile {
  about: Record<string, unknown>;
  parts: FilePart[];
}

export const toReadableFile = async (
  buffer: Buffer,
  mime: AttachmentMimeType,
  _pages?: PageRange
): Promise<ReadableFile> => {
  // Claude's apps drop PDF files that a tool returns, so a PDF can't be passed on as it is.
  if (mime === 'application/pdf') {
    throw ApiError.badRequest('Lyra cannot open PDF files for this connection yet.');
  }

  if (buffer.length > MAX_PICTURE_BYTES) {
    throw ApiError.badRequest('This picture is too large to open for this connection.');
  }

  return {
    about: {},
    parts: [{ type: 'image', data: buffer.toString('base64'), mimeType: mime }],
  };
};
