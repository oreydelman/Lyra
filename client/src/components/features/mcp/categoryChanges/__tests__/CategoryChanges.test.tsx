import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '@/api/axios';
import CategoryChangesSection from '@/components/features/mcp/categoryChanges/CategoryChangesSection';
import { API_ROUTES } from '@/constants/Routes';
import { alertTitle } from '@/test/alertTitle';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';
import { McpCategoryBatch, McpCategoryChange } from '@/types/McpCategoryBatch';

vi.mock('@/api/axios', () => ({ default: { get: vi.fn(), post: vi.fn() } }));

const change = (overrides: Partial<McpCategoryChange> = {}): McpCategoryChange => ({
  name: 'חומוס אליהו',
  date: '2026-12-26T00:00:00.000Z',
  isFuturePayments: false,
  from: 'ליסה · כללי',
  to: 'ליסה · דייטים',
  skipReason: null,
  ...overrides,
});

const batch = (id: string, overrides: Partial<McpCategoryBatch> = {}): McpCategoryBatch => ({
  id,
  appName: 'Claude',
  userName: `Member ${id}`,
  savedAt: '2026-12-20T19:03:00.000Z',
  undoneAt: null,
  changes: [
    change(),
    change({ name: 'סופר פארם', from: null, to: 'בריאות' }),
    change({ name: 'Netflix', date: null, isFuturePayments: true, to: 'מנויים' }),
  ],
  ...overrides,
});

const answer = (batches: McpCategoryBatch[], hasMore = false) =>
  ({ data: { success: true, data: { batches, hasMore } } }) as never;

const text = (key: string, options = {}) => t(`mcp:categoryChanges.${key}`, options);
const cardTitle = (id: string) => text('madeBy', { app: 'Claude', name: `Member ${id}` });
const renderSection = (hasConnections = true) =>
  renderWithProviders(<CategoryChangesSection hasConnections={hasConnections} />);

describe('changes made through AI', () => {
  beforeEach(() => vi.resetAllMocks());

  it('opens the newest batch and shows what moved from where to where', async () => {
    vi.mocked(api.get).mockResolvedValue(answer([batch('1'), batch('2')]));
    const { user } = renderSection();

    const first = await screen.findByRole('button', { name: new RegExp(cardTitle('1')) });
    const second = screen.getByRole('button', { name: new RegExp(cardTitle('2')) });

    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(second).toHaveAttribute('aria-expanded', 'false');
    expect(first).toHaveTextContent(text('count', { count: 3 }));
    expect(screen.getAllByRole('listitem').map(row => row.textContent)).toEqual([
      expect.stringMatching(/חומוס אליהו26\/12ליסה · כלליליסה · דייטים/),
      expect.stringContaining(text('noCategory')),
      expect.stringContaining(text('allUpcoming')),
    ]);

    await user.click(second);
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
  });

  it('undoes after one question and shows only what stayed, with the reason', async () => {
    const undone = batch('1', {
      undoneAt: '2026-12-28T10:00:00.000Z',
      changes: [change({ skipReason: 'changedAgain' }), change({ name: 'Back' }), change()],
    });
    vi.mocked(api.get)
      .mockResolvedValueOnce(answer([batch('1')]))
      .mockResolvedValue(answer([undone]));
    vi.mocked(api.post).mockResolvedValue({ data: { data: undone } });
    const { user } = renderSection();

    await user.click(await screen.findByRole('button', { name: text('undo') }));
    expect(api.post).not.toHaveBeenCalled();
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(text('undoDialog.body', { count: 3 }))).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: text('undo') }));

    expect(vi.mocked(api.post).mock.calls[0][0]).toBe(API_ROUTES.MCP.CATEGORY_BATCH_UNDO('1'));
    expect(await screen.findByText(text('undone'))).toBeInTheDocument();
    expect(
      screen.getByText(`${text('restored', { count: 2 })} ${text('skipped', { count: 1 })}`)
    ).toBeInTheDocument();
    const [row, ...others] = screen.getAllByRole('listitem');
    expect(others).toEqual([]);
    expect(row).toHaveTextContent(text('skipReasons.changedAgain'));
    expect(screen.queryByRole('button', { name: text('undo') })).not.toBeInTheDocument();
  });

  it('keeps the batch as it is and says so when the undo fails', async () => {
    vi.mocked(api.get).mockResolvedValue(answer([batch('1')]));
    vi.mocked(api.post).mockRejectedValue(new Error('offline'));
    const { user } = renderSection();

    await user.click(await screen.findByRole('button', { name: text('undo') }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: text('undo') })
    );

    expect(await screen.findByText(alertTitle(text('undoDialog.error')))).toBeInTheDocument();
    expect(screen.queryByText(text('undone'))).not.toBeInTheDocument();
  });

  it('brings the next ones on demand, each once', async () => {
    vi.mocked(api.get)
      .mockResolvedValueOnce(answer([batch('1'), batch('2')], true))
      .mockResolvedValueOnce(answer([batch('2'), batch('3')]));
    const { user } = renderSection();

    await user.click(await screen.findByRole('button', { name: text('showMore') }));

    expect(await screen.findByText(cardTitle('3'))).toBeInTheDocument();
    expect(screen.getAllByText(cardTitle('2'))).toHaveLength(1);
    expect(vi.mocked(api.get).mock.calls[1][0]).toBe(API_ROUTES.MCP.CATEGORY_BATCHES(2));
    expect(screen.queryByRole('button', { name: text('showMore') })).not.toBeInTheDocument();
  });

  it('names nobody when the person deleted their account', async () => {
    vi.mocked(api.get).mockResolvedValue(answer([batch('1', { userName: '__anonymous__' })]));
    renderSection();

    expect(
      await screen.findByText(text('madeByFormerMember', { app: 'Claude' }))
    ).toBeInTheDocument();
  });

  it('explains the empty list only to someone who connected an AI', async () => {
    vi.mocked(api.get).mockResolvedValue(answer([]));
    const { unmount } = renderSection();
    expect(await screen.findByText(text('empty'))).toBeInTheDocument();
    unmount();

    renderSection(false);
    await waitFor(() => expect(screen.queryByText(text('title'))).not.toBeInTheDocument());
  });

  it('offers to try again after an error', async () => {
    vi.mocked(api.get).mockRejectedValue(new Error('offline'));
    const { user } = renderSection();

    const retry = await screen.findByRole('button', { name: text('retry') }, { timeout: 10_000 });
    expect(screen.getByText(text('loadError'))).toBeInTheDocument();
    vi.mocked(api.get).mockResolvedValue(answer([batch('1')]));
    await user.click(retry);

    expect(await screen.findByText(cardTitle('1'))).toBeInTheDocument();
  });
});
