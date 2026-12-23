import { describe, expect, it } from 'vitest';

import {
  isFailedSave,
  reasonForRejectedExtension,
  reasonForServerMessage,
} from '@/pages/Import/utils/importFailureReason';

describe('the reason recorded for a failed import', () => {
  it.each([
    ['.pdf', 'wrong_type_pdf'],
    ['.xls', 'wrong_type_xls'],
    ['.numbers', 'wrong_type_other'],
  ])('a %s file is %s', (extension, reason) => {
    expect(reasonForRejectedExtension(extension)).toBe(reason);
  });

  it.each([
    ['Unsupported file type: application/pdf. Only xlsx and csv files are accepted.', 'wrong_type_other'],
    ['File exceeds the 5MB size limit.', 'too_big'],
    ['File mixes formats (credit-card and bank-statement). Each file must be a single format.', 'mixed_formats'],
    ['Could not detect column headers. Supported formats: ...', 'columns_not_recognized'],
    ['No valid rows found after parsing.', 'no_rows'],
    ['File is empty or could not be read.', 'no_rows'],
    ['Internal server error', 'could_not_read'],
    ['', 'unknown'],
    ['Request failed with status code 500', 'unknown'],
  ])('"%s" is %s', (message, reason) => {
    expect(reasonForServerMessage(message)).toBe(reason);
  });

  it.each([
    [{ inserted: 0, failed: 3 }, true],
    [{ inserted: 2, failed: 1 }, false],
    [{ inserted: 0, failed: 0 }, false],
  ])('a save result of %o counts as failed: %s', (result, failed) => {
    expect(isFailedSave(result)).toBe(failed);
  });
});
