import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ImportWizardProvider, useImportWizard } from '@/pages/Import/ImportWizardContext';
import UploadStep from '@/pages/Import/steps/upload';

const post = vi.fn();
const trackImportFailure = vi.fn();

vi.mock('@/api/axios', () => ({ default: { post: (...args: unknown[]) => post(...args) } }));
vi.mock('@/hooks/analytics/useImportFailureTracking', () => ({
  useImportFailureTracking: () => trackImportFailure,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const READING = 'importWizard.upload.reading';
const FOUND = 'importWizard.upload.rowCount';

const previewOf = (name: string) => ({
  data: {
    success: true,
    data: {
      rowCount: 1,
      rows: [{ date: '2026-12-01', name, amount: 14 }],
      sample: [{ date: '2026-12-01', name, amount: 14 }],
      cards: [],
      warnings: [],
      dateRange: null,
      format: 'credit-card',
    },
  },
});

const serverError = (message: string) => ({ response: { data: { error: message } } });

const WizardProbe = () => {
  const { canProceed, rows, file } = useImportWizard();

  return (
    <output data-testid="wizard">
      {JSON.stringify({ canProceed, rows: rows.map(row => row.name), file: file?.name ?? null })}
    </output>
  );
};

const wizard = () => JSON.parse(screen.getByTestId('wizard').textContent ?? '{}');

const renderStep = () =>
  render(
    <ImportWizardProvider>
      <UploadStep />
      <WizardProbe />
    </ImportWizardProvider>
  );

const heading = (name: string) => screen.findByRole('heading', { name }, { timeout: 2000 });

const input = () => document.querySelector('input[type="file"]') as HTMLInputElement;

const fileNamed = (name: string) => new File(['a,b'], name);

const pick = (name: string) => fireEvent.change(input(), { target: { files: [fileNamed(name)] } });

const dragOnto = (target: Element, names: string[]) => {
  const dataTransfer = { types: ['Files'], files: names.map(fileNamed) };
  fireEvent.dragEnter(target, { dataTransfer });

  return { dataTransfer };
};

describe('the import upload step', () => {
  beforeEach(() => {
    post.mockReset();
    trackImportFailure.mockReset();
    post.mockResolvedValue(previewOf('Coffee'));
  });

  afterEach(cleanup);

  it('goes straight to the result for a fast file', async () => {
    renderStep();
    let wasReadingShown = false;
    const observer = new MutationObserver(() => {
      wasReadingShown ||= Boolean(screen.queryByRole('heading', { name: READING }));
    });
    observer.observe(document.body, { childList: true, subtree: true });

    pick('fast.csv');

    await heading(FOUND);
    observer.disconnect();
    expect(wasReadingShown).toBe(false);
  });

  it('shows the reading state for a slow file, long enough to be seen, then the result', async () => {
    post.mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(previewOf('Coffee')), 400))
    );
    renderStep();

    pick('slow.csv');

    await heading(READING);
    const shownAt = Date.now();
    expect(wizard().canProceed).toBe(false);

    await heading(FOUND);
    expect(Date.now() - shownAt).toBeGreaterThanOrEqual(450);
  });

  it.each([
    ['inside the box', () => screen.getByRole('button', { name: 'importWizard.upload.browse' })],
    ['elsewhere on the page', () => document.body],
  ])('reads a file dropped %s', async (_label, target) => {
    renderStep();

    const drag = dragOnto(target(), ['dropped.csv', 'second.csv']);
    expect(await heading('importWizard.upload.dropzoneActive')).toBeTruthy();
    // The box redraws under the pointer, so the drop lands on whatever is there now.
    const wasNotCancelled = fireEvent.drop(screen.getByRole('heading'), {
      dataTransfer: drag.dataTransfer,
    });

    expect(wasNotCancelled).toBe(false);
    await heading(FOUND);
    expect(wizard().file).toBe('dropped.csv');
  });

  it('returns to the start when the drag leaves the page', async () => {
    renderStep();

    dragOnto(document.body, ['a.csv']);
    await heading('importWizard.upload.dropzoneActive');
    fireEvent.dragLeave(document.body, { dataTransfer: { types: ['Files'] } });

    expect(await heading('importWizard.upload.dropzone')).toBeTruthy();
  });

  it.each([
    ['pdf', 'statement.pdf', null],
    ['oldExcel', 'statement.xls', null],
    ['wrongType', 'statement.txt', null],
    ['unreadable', 'statement.xlsx', serverError('Internal server error')],
    ['noRows', 'statement.csv', serverError('No valid rows found')],
    ['unknownColumns', 'statement.csv', serverError('Could not detect column headers.')],
    ['mixedFormats', 'statement.csv', serverError('File mixes formats.')],
    ['noConnection', 'statement.csv', new Error('Network Error')],
    ['unexpected', 'statement.csv', serverError('Something odd')],
  ])('shows the %s error, and takes the same file again', async (problem, name, error) => {
    if (error) {
      post.mockRejectedValue(error);
    }

    renderStep();

    pick(name);
    await heading(`importWizard.problem.${problem}.title`);
    expect(screen.getByText(`importWizard.problem.${problem}.tip`)).toBeTruthy();
    expect(wizard()).toEqual({ canProceed: false, rows: [], file: null });

    pick(name);
    await waitFor(() => expect(trackImportFailure).toHaveBeenCalledTimes(2));
    expect(input().value).toBe('');
  });

  it('shows the too big error', async () => {
    renderStep();
    const big = fileNamed('big.csv');
    Object.defineProperty(big, 'size', { value: 6 * 1024 * 1024 });

    fireEvent.change(input(), { target: { files: [big] } });

    expect(await heading('importWizard.problem.tooBig.title')).toBeTruthy();
    expect(trackImportFailure).toHaveBeenCalledWith('too_big');
  });

  it('replaces the rows with the new file, and keeps them if the picker is cancelled', async () => {
    renderStep();
    expect(wizard().canProceed).toBe(false);

    pick('first.csv');
    await heading(FOUND);
    expect(wizard()).toEqual({ canProceed: true, rows: ['Coffee'], file: 'first.csv' });

    fireEvent.change(input(), { target: { files: [] } });
    expect(wizard().rows).toEqual(['Coffee']);

    post.mockResolvedValue(previewOf('Fuel'));
    pick('second.csv');

    await waitFor(() => expect(wizard().file).toBe('second.csv'));
    expect(wizard().rows).toEqual(['Fuel']);
    expect(screen.queryByText('Coffee')).toBeNull();
  });

  it('leaves no old rows behind when the replacement fails', async () => {
    renderStep();
    pick('first.csv');
    await heading(FOUND);

    pick('statement.pdf');

    await heading('importWizard.problem.pdf.title');
    expect(wizard()).toEqual({ canProceed: false, rows: [], file: null });
    expect(screen.queryByText('Coffee')).toBeNull();
  });
});
