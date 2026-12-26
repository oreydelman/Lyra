import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactElement } from 'react';

import LyraThemeProvider from '@/providers/LyraThemeProvider';
import MyUILabelsProvider from '@/providers/MyUILabelsProvider';
import { SnackbarProvider } from '@/providers/SnackbarProvider';

/** Renders with the app's theme, labels and a fresh query client that never retries. */
export const renderWithProviders = (ui: ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const user = userEvent.setup();

  const view = render(
    <QueryClientProvider client={queryClient}>
      <LyraThemeProvider>
        <MyUILabelsProvider>
          <SnackbarProvider>{ui}</SnackbarProvider>
        </MyUILabelsProvider>
      </LyraThemeProvider>
    </QueryClientProvider>
  );

  return { ...view, user, queryClient };
};
