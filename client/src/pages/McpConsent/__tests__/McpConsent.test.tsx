import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/mcpConnections';
import McpConsentDetails from '@/pages/McpConsent/McpConsentDetails';
import McpConsentSkeleton from '@/pages/McpConsent/McpConsentSkeleton';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

vi.mock('@/api/mcpConnections');

const app = { clientName: 'Claude' };
const request = {
  requestId: 'r1',
  clientName: 'Claude',
  redirectHost: 'claude.ai',
  // What the app asks for never decides what is checked.
  scopes: ['mcp:read', 'mcp:categories', 'mcp:files'],
  expiresAt: '2026-12-29T00:00:00.000Z',
  workspaces: [{ id: 'w1', name: 'הבית שלנו', type: 'shared' as const, isActive: true }],
};
const user = { _id: 'u1', name: 'Maya', email: 'maya@example.com' };

const editingBox = () =>
  screen.getByRole('checkbox', { name: new RegExp(t('mcp:consent.editing.label', app)) });

const button = (key: string) => screen.getByRole('button', { name: t(`mcp:consent.${key}`) });

const renderDetails = () =>
  renderWithProviders(<McpConsentDetails request={request} user={user as never} />);

describe('the approval screen', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(api.approveMcpConsentRequest).mockResolvedValue({ redirectUrl: '#back' });
  });

  it('starts with nothing checked, whatever the app asked for, and approves viewing only', async () => {
    const { user: person } = renderDetails();

    screen.getAllByRole('checkbox').forEach(box => expect(box).not.toBeChecked());
    await person.click(button('allowViewing'));

    await waitFor(() =>
      expect(vi.mocked(api.approveMcpConsentRequest).mock.calls[0][0]).toEqual({
        requestId: 'r1',
        workspaceId: 'w1',
        includeFiles: false,
        allowCategoryEditing: false,
      })
    );
  });

  it('says on the button that editing is included once it is checked', async () => {
    const { user: person } = renderDetails();

    await person.click(editingBox());
    expect(screen.getByText(t('mcp:consent.editing.warning', app))).toBeInTheDocument();
    await person.click(button('allowWithEditing'));

    await waitFor(() =>
      expect(vi.mocked(api.approveMcpConsentRequest).mock.calls[0][0]).toMatchObject({
        includeFiles: false,
        allowCategoryEditing: true,
      })
    );
  });

  it('shows the same boxes, closed, while the request loads', () => {
    renderWithProviders(<McpConsentSkeleton />);

    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(2);
    boxes.forEach(box => {
      expect(box).not.toBeChecked();
      expect(box).toBeDisabled();
    });
  });
});
