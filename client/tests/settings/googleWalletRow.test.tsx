import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import GoogleWalletRow from '@/components/features/users/SettingsModal/GoogleWalletRow';

const getShortcutConnectionState = vi.fn();

vi.mock('@/api/shortcut', () => ({
  getShortcutConnectionState: () => getShortcutConnectionState(),
  revokeShortcut: vi.fn(),
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/providers/SnackbarProvider', () => ({ useSnackbar: () => ({ alertError: vi.fn() }) }));

const renderRow = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GoogleWalletRow />
    </QueryClientProvider>
  );

describe('the Google Wallet row in Settings', () => {
  afterEach(cleanup);

  it('lets a connected person disconnect', async () => {
    getShortcutConnectionState.mockResolvedValue({ connected: true, connectedAt: null });
    renderRow();

    expect(
      await screen.findByRole('button', { name: 'settingsModal.googleWallet.disconnect' })
    ).toBeTruthy();
  });

  it('is not there for anyone else', async () => {
    getShortcutConnectionState.mockResolvedValue({ connected: false, connectedAt: null });
    renderRow();

    await waitFor(() => expect(getShortcutConnectionState).toHaveBeenCalled());
    expect(screen.queryByText('Google Wallet')).toBeNull();
  });
});
