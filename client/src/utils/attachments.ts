import { ATTACHMENT_MAX_SIZE_BYTES, ATTACHMENT_MIME_TYPES } from '@lyra/shared';

import { replaceExtension } from '@/utils/fileNames';
import { shrinkPhoto } from '@/utils/shrinkPhoto';

export const ATTACHMENT_ACCEPT = [
  ...ATTACHMENT_MIME_TYPES,
  'image/heic',
  'image/heif',
  '.heic',
  '.heif',
].join(',');

export type AttachmentValidationError = 'unsupportedType' | 'tooLarge';

const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * 1024;

const isHeic = (file: File) => /image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);

const isAllowedType = (file: File) =>
  isHeic(file) || (ATTACHMENT_MIME_TYPES as readonly string[]).includes(file.type);

export const validateAttachmentFile = (file: File): AttachmentValidationError | null => {
  if (!isAllowedType(file)) {
    return 'unsupportedType';
  }

  if (file.size > ATTACHMENT_MAX_SIZE_BYTES) {
    return 'tooLarge';
  }

  return null;
};

// iPhones save photos as HEIC, which browsers can't display and the server doesn't accept.
const convertHeicToJpeg = async (file: File): Promise<File> => {
  if (!isHeic(file)) {
    return file;
  }

  const { default: heic2any } = await import('heic2any');
  const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.85 });
  const blob = Array.isArray(converted) ? converted[0] : converted;

  return new File([blob], replaceExtension(file.name, 'jpg'), { type: 'image/jpeg' });
};

export const prepareAttachmentFile = async (file: File): Promise<File> =>
  shrinkPhoto(await convertHeicToJpeg(file));

// Without the isolate, Hebrew text shows the unit before the number.
const isolateLtr = (text: string) => `\u2066${text}\u2069`;

export const formatFileSize = (bytes: number) => {
  if (bytes < BYTES_PER_MB) {
    return isolateLtr(`${Math.max(1, Math.round(bytes / BYTES_PER_KB))}\u00a0KB`);
  }

  return isolateLtr(`${Number((bytes / BYTES_PER_MB).toFixed(1))}\u00a0MB`);
};

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
