import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ConfirmStep from '@/pages/Import/steps/ConfirmStep';

type FooterAction = { onClick: () => void } | null;

const post = vi.fn();
const setFooterPrimaryAction = vi.fn<(action: FooterAction) => void>();
const wizard = {
  rows: [{ date: '2026-12-01', name: 'Coffee', amount: 14, card: 'single', selected: false, categoryId: null }],
  settings: { accountId: 'a1', cardAssignments: {}, dateFilter: null },
  preview: null,
  cards: [],
  resetWizard: vi.fn(),
  skippedDuplicatesCount: 0,
  setFooterPrimaryAction,
  setIsImportComplete: vi.fn(),
};

vi.mock('@/api/axios', () => ({ default: { post: (...args: unknown[]) => post(...args) } }));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: { _id: 'u1', analyticsConsent: 'accepted' } }) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));
vi.mock('@/pages/Import/ImportWizardContext', () => ({ useImportWizard: () => wizard }));
vi.mock('@/providers/SnackbarProvider', () => ({ useSnackbar: () => ({ alertError: vi.fn() }) }));
vi.mock('@/hooks/entities/useAccounts', () => ({ useAccounts: () => ({ accounts: [] }) }));
vi.mock('@/hooks/entities/usePaymentMethods', () => ({ usePaymentMethods: () => ({ paymentMethods: [] }) }));

const SUCCESS_TITLE = 'importWizard.confirm.success.title';
const NOT_SAVED_TITLE = 'importWizard.problem.notSaved.title';
const UNCONFIRMED_TITLE = 'importWizard.problem.saveUnconfirmed.title';
const PARTLY_SAVED_TITLE = 'importWizard.problem.partlySaved.title';
const analyticsCalls = () => post.mock.calls.filter(([url]) => url.startsWith('/api/analytics/'));

const answerSaveWith = (save: () => Promise<unknown>, sendEvent: () => Promise<unknown> = async () => ({})) =>
  post.mockImplementation((url: string) => (url.startsWith('/api/analytics/') ? sendEvent() : save()));

const savedResult = (inserted: number, failed: number) => async () => ({
  data: { success: true, data: { inserted, skipped: 0, failed } },
});

const submitImport = async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ConfirmStep />
    </QueryClientProvider>
  );
  await act(async () => setFooterPrimaryAction.mock.lastCall![0]!.onClick());
};

describe('recording a failed save', () => {
  beforeEach(() => {
    post.mockReset();
    setFooterPrimaryAction.mockReset();
  });

  afterEach(cleanup);

  it('records one event when the request fails', async () => {
    answerSaveWith(async () => {
      throw new Error('server down');
    });

    await submitImport();

    await waitFor(() =>
      expect(analyticsCalls()).toEqual([['/api/analytics/import-failed', { reason: 'save_failed' }]])
    );
    expect(screen.getByText(UNCONFIRMED_TITLE)).toBeTruthy();
    expect(screen.queryByText(SUCCESS_TITLE)).toBeNull();
  });

  it.each([
    [404, NOT_SAVED_TITLE],
    [500, UNCONFIRMED_TITLE],
  ])('after a %s answer shows %s', async (status, title) => {
    answerSaveWith(async () => {
      throw { response: { status } };
    });

    await submitImport();

    expect(await screen.findByText(title)).toBeTruthy();
  });

  it('records one event when the server answers but could not save a single row', async () => {
    answerSaveWith(savedResult(0, 3));

    await submitImport();

    await waitFor(() =>
      expect(analyticsCalls()).toEqual([['/api/analytics/import-failed', { reason: 'save_failed' }]])
    );
    expect(screen.getByText(NOT_SAVED_TITLE)).toBeTruthy();
    expect(screen.queryByText(SUCCESS_TITLE)).toBeNull();
  });

  it('records nothing when rows were saved', async () => {
    answerSaveWith(savedResult(2, 1));

    await submitImport();

    expect(await screen.findByText(SUCCESS_TITLE)).toBeTruthy();
    expect(screen.getByText(PARTLY_SAVED_TITLE)).toBeTruthy();
    expect(analyticsCalls()).toHaveLength(0);
  });

  it('still shows the problem when sending the event fails', async () => {
    answerSaveWith(savedResult(0, 3), async () => {
      throw new Error('analytics down');
    });

    await submitImport();

    expect(await screen.findByText(NOT_SAVED_TITLE)).toBeTruthy();
  });
});
