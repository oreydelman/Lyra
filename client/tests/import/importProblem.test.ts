import { IMPORT_FAILURE_REASONS } from '@lyra/shared';
import { describe, expect, it } from 'vitest';

import he from '@/locales/he/transactions.json';
import {
  problemForFailedPreview,
  problemForFailedSave,
  problemForReason,
} from '@/pages/Import/utils/importProblem';

describe('the problem shown for a failed import', () => {
  it.each(IMPORT_FAILURE_REASONS)('%s has a message', reason => {
    expect(he.importWizard.problem[problemForReason(reason)].title).toBeTruthy();
  });

  it('is the connection when no answer came back', () => {
    expect(problemForFailedPreview(new Error('timeout'), 'unknown')).toBe('noConnection');
  });

  it('is the file when the server refused it', () => {
    expect(problemForFailedPreview({ response: { status: 400 } }, 'mixed_formats')).toBe(
      'mixedFormats'
    );
  });

  it.each([
    [{ response: { status: 400 } }, 'notSaved'],
    [{ response: { status: 500 } }, 'saveUnconfirmed'],
    [new Error('timeout'), 'saveUnconfirmed'],
    [null, 'saveUnconfirmed'],
  ])('is certain about an unsaved import only after a refusal: %o', (error, problem) => {
    expect(problemForFailedSave(error)).toBe(problem);
  });
});
