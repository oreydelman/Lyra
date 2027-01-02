import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '@/api/axios';
import ConnectedAppRow from '@/components/features/users/SettingsModal/ConnectedAppRow';
import { API_ROUTES } from '@/constants/Routes';
import { alertTitle } from '@/test/alertTitle';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';
import { McpConnection } from '@/types/McpConnection';

vi.mock('@/api/axios', () => ({ default: { put: vi.fn() } }));

const connection: McpConnection = {
  id: 'c1',
  name: 'Claude',
  kind: 'oauth',
  workspaceId: 'w1',
  workspaceName: 'הבית שלנו',
  createdAt: '2026-12-05T10:00:00.000Z',
  lastUsedAt: null,
  expiresAt: null,
  access: { details: true, files: false, categories: false },
  mayNeedReconnect: false,
};

const renderRow = (overrides: Partial<McpConnection> = {}) =>
  renderWithProviders(
    <ConnectedAppRow connection={{ ...connection, ...overrides }} requestRevoke={vi.fn()} />
  );

const editing = { access: { ...connection.access, categories: true } };
const dialogText = (key: string, options = {}) =>
  t(`mcp:connectedApps.editing.dialog.${key}`, options);
const reconnectText = dialogText('reconnect', { name: 'Claude' });

describe('the switch for changing categories', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(api.put).mockResolvedValue({ data: {} });
  });

  it('asks before it turns on, and changes nothing on cancel', async () => {
    const { user } = renderRow();
    const toggle = screen.getByRole('switch');

    await user.click(toggle);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(dialogText('title', { name: 'Claude' }))).toBeInTheDocument();
    expect(
      within(dialog).getByText(dialogText('body', { household: 'הבית שלנו' }))
    ).toBeInTheDocument();
    expect(within(dialog).queryByText(reconnectText)).not.toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: dialogText('cancel') }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(api.put).not.toHaveBeenCalled();
    expect(toggle).not.toBeChecked();
  });

  it('saves after the confirmation', async () => {
    const { user } = renderRow();

    await user.click(screen.getByRole('switch'));
    await user.click(await screen.findByRole('button', { name: dialogText('confirm') }));

    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith(API_ROUTES.MCP.CATEGORY_EDITING('c1'), {
        connectionId: 'c1',
        isAllowed: true,
      })
    );
  });

  it('turns off right away, without a question', async () => {
    const { user } = renderRow(editing);

    expect(screen.getByText(t('mcp:connectedApps.access.edit'))).toBeInTheDocument();
    await user.click(screen.getByRole('switch'));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() =>
      expect(vi.mocked(api.put).mock.calls[0][1]).toMatchObject({ isAllowed: false })
    );
  });

  it('stays as it was and says so when saving fails', async () => {
    vi.mocked(api.put).mockRejectedValue(new Error('offline'));
    const { user } = renderRow(editing);

    await user.click(screen.getByRole('switch'));

    expect(await screen.findByText(alertTitle(t('mcp:connectedApps.editing.error')))).toBeInTheDocument();
    expect(screen.getByRole('switch')).toBeChecked();
  });

  it('says to connect again when the connection is older than the feature', async () => {
    const { user } = renderRow({ mayNeedReconnect: true });

    await user.click(screen.getByRole('switch'));

    expect(await screen.findByText(reconnectText)).toBeInTheDocument();
  });

  it('is not there for a personal token, which only views', () => {
    renderRow({ kind: 'personal' });

    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.getByText(t('mcp:connectedApps.access.view'))).toBeInTheDocument();
  });

  it('shows viewing only while an older server says nothing about access', () => {
    renderRow({ access: undefined as never });

    expect(screen.getByText(t('mcp:connectedApps.access.view'))).toBeInTheDocument();
    expect(screen.getByRole('switch')).not.toBeChecked();
  });
});
