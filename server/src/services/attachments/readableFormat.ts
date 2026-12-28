import { AttachmentMimeType } from '@lyra/shared';

// Claude cuts a tool result at about 150,000 characters, and a picture grows by a third as base64.
export const MAX_PICTURE_BYTES = 100_000;

export interface PageRange {
  first: number;
  last: number;
}

type FilePart = { type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string };

export interface ReadableFile {
  about: Record<string, unknown>;
  parts: FilePart[];
}

export const toPicturePart = (buffer: Buffer, mimeType: AttachmentMimeType): FilePart => ({
  type: 'image',
  data: buffer.toString('base64'),
  mimeType,
});
