import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const post = vi.fn();
const wizard = {
  setFile: vi.fn(),
  setPreview: vi.fn(),
  setRows: vi.fn(),
  setCanProceed: vi.fn(),
  file: null,
  preview: null,
};

vi.mock('@/api/axios', () => ({ default: { post: (...args: unknown[]) => post(...args) } }));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: { _id: 'u1', analyticsConsent: 'accepted' } }) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/pages/Import/ImportWizardContext', () => ({ useImportWizard: () => wizard }));
vi.mock('@/providers/SnackbarProvider', () => ({ useSnackbar: () => ({ alertError: vi.fn() }) }));

const isAnalytics = (url: string) => url.startsWith('/api/analytics/');

const pick = (name: string) => {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [new File(['a,b'], name)] } });
};

const previewOf = (rowCount: number) => ({
  data: {
    success: true,
    data: { rowCount, rows: [{ date: '2026-12-01', name: 'Coffee', amount: -14 }], sample: [], cards: [], warnings: [], format: 'credit_card' },
  },
});

describe('the import upload step when recording a failure fails', () => {
  beforeEach(() => {
    post.mockReset();
    Object.values(wizard).forEach(value => typeof value === 'function' && vi.mocked(value).mockReset());
  });

  afterEach(cleanup);

  const renderUploadStep = async () => {
    const { default: UploadStep } = await import('@/pages/Import/steps/upload');
    render(<UploadStep />);
  };

  it('still shows the wrong file type message', async () => {
    post.mockRejectedValue(new Error('analytics down'));
    await renderUploadStep();

    pick('statement.pdf');

    expect(await screen.findByRole('heading', { name: 'importWizard.problem.pdf.title' })).toBeTruthy();
    expect(post).toHaveBeenCalledWith('/api/analytics/import-failed', { reason: 'wrong_type_pdf' });
  });

  it('still shows the server error message', async () => {
    post.mockImplementation(async (url: string) => {
      if (isAnalytics(url)) {
        throw new Error('analytics down');
      }

      throw { response: { data: { error: 'File mixes formats (credit-card and bank-statement).' } } };
    });
    await renderUploadStep();

    pick('statement.csv');

    expect(await screen.findByRole('heading', { name: 'importWizard.problem.mixedFormats.title' })).toBeTruthy();
    expect(post).toHaveBeenCalledWith('/api/analytics/import-failed', { reason: 'mixed_formats' });
  });

  it.each([
    ['a damaged or locked file', 'Internal server error', 'importWizard.problem.unreadable.title', 'could_not_read'],
    ['an empty file', 'File is empty or could not be read.', 'importWizard.problem.noRows.title', 'no_rows'],
  ])('records %s once and keeps the message', async (_label, error, messageKey, reason) => {
    post.mockImplementation(async (url: string) => {
      if (isAnalytics(url)) {
        return {};
      }

      throw { response: { data: { error } } };
    });
    await renderUploadStep();

    pick('statement.xlsx');

    expect(await screen.findByRole('heading', { name: messageKey })).toBeTruthy();
    expect(post.mock.calls.filter(([url]) => isAnalytics(url))).toEqual([
      ['/api/analytics/import-failed', { reason }],
    ]);
  });

  it('lets the person pick again after a file fails, with nothing marked as ready', async () => {
    post.mockImplementation(async (url: string) => {
      if (isAnalytics(url)) {
        return {};
      }

      throw { response: { data: { error: 'Could not detect column headers.' } } };
    });
    await renderUploadStep();

    pick('statement.csv');

    expect(await screen.findByRole('heading', { name: 'importWizard.problem.unknownColumns.title' })).toBeTruthy();
    expect(wizard.setFile).toHaveBeenLastCalledWith(null);
    expect(wizard.setPreview).toHaveBeenLastCalledWith(null);
    expect(wizard.setCanProceed).toHaveBeenLastCalledWith(false);
  });

  it('blames the connection, not the file, when the server never answers', async () => {
    post.mockRejectedValue(new Error('Network Error'));
    await renderUploadStep();

    pick('statement.csv');

    expect(await screen.findByRole('heading', { name: 'importWizard.problem.noConnection.title' })).toBeTruthy();
  });

  it('still loads a good file and records nothing', async () => {
    post.mockImplementation(async (url: string) => {
      if (isAnalytics(url)) {
        throw new Error('analytics down');
      }

      return previewOf(1);
    });
    await renderUploadStep();

    pick('statement.csv');

    await waitFor(() => expect(wizard.setRows).toHaveBeenCalled());
    expect(wizard.setCanProceed).toHaveBeenLastCalledWith(true);
    expect(post.mock.calls.filter(([url]) => isAnalytics(url))).toHaveLength(0);
  });
});
