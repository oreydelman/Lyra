import { ImportFailureReason } from '@lyra/shared';

import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE } from '@/pages/Import/constants/upload';

export const reasonForRejectedExtension = (extension: string): ImportFailureReason => {
  if (extension === '.pdf') {
    return 'wrong_type_pdf';
  }

  if (extension === '.xls') {
    return 'wrong_type_xls';
  }

  return 'wrong_type_other';
};

// The preview request only parses the file, so an unexpected server error there means the
// parser could not open it (damaged or password protected).
const UNREADABLE_FILE_MESSAGE = 'Internal server error';

// Mirrors resolveErrorKey, so the reason recorded matches the message the person saw.
export const reasonForServerMessage = (message: string): ImportFailureReason => {
  if (message.includes('Unsupported file type')) {
    return 'wrong_type_other';
  }

  if (message.includes('size limit')) {
    return 'too_big';
  }

  if (message.includes('mixes formats')) {
    return 'mixed_formats';
  }

  if (message.includes('Could not detect') || message.includes('Supported formats')) {
    return 'columns_not_recognized';
  }

  if (message.includes('No valid rows') || message.includes('empty')) {
    return 'no_rows';
  }

  if (message.includes('parse') || message.includes('column') || message === UNREADABLE_FILE_MESSAGE) {
    return 'could_not_read';
  }

  return 'unknown';
};

// The server answers with success even when the database refused every row.
export const isFailedSave = ({ inserted, failed }: { inserted: number; failed: number }): boolean =>
  inserted === 0 && failed > 0;

export const reasonForRejectedFile = (file: File): ImportFailureReason | null => {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return reasonForRejectedExtension(extension);
  }

  return file.size > MAX_FILE_SIZE ? 'too_big' : null;
};
