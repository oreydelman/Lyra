import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePendingDelete } from '@/hooks/common/usePendingDelete';
import { ExpandedTransactionDto } from '@/types/Transaction';

const alertError = vi.fn();

// New functions on every render, as the real provider returns them.
vi.mock('@/providers/SnackbarProvider', () => ({
  useSnackbar: () => ({ alertError: (message: string) => alertError(message) }),
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const LIST_KEY = ['transactions', { page: 1 }];

let queryClient: QueryClient;

const rows = () =>
  queryClient
    .getQueryData<{ data: { data: { _id: string }[] } }>(LIST_KEY)!
    .data.data.map(row => row._id);

const renderPendingDelete = () =>
  renderHook(() => usePendingDelete(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

const transaction = (_id: string) => ({ _id }) as ExpandedTransactionDto;

const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

const sent: string[] = [];

const serverDelete =
  (id: string, ms: number, outcome: 'ok' | 'fail' = 'ok') =>
  () =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => {
        if (outcome === 'fail') {
          reject(new Error('500'));

          return;
        }

        sent.push(id);
        resolve();
      }, ms)
    );

beforeEach(() => {
  vi.useFakeTimers();
  sent.length = 0;
  alertError.mockClear();
  queryClient = new QueryClient();
  queryClient.setQueryData(LIST_KEY, {
    data: { data: ['coffee', 'taxi', 'lunch', 'rent'].map(_id => ({ _id })) },
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('deleting several rows quickly', () => {
  const deleteThree = async (hook: ReturnType<typeof renderPendingDelete>, coffee = 'ok') => {
    const remove = async (id: string, ms: number, outcome: 'ok' | 'fail' = 'ok') => {
      act(() => void hook.result.current.triggerDelete(transaction(id), serverDelete(id, ms, outcome)));
      await wait(100);
    };

    await remove('coffee', 1000, coffee as 'ok' | 'fail');
    await remove('taxi', 10);
    await remove('lunch', 10);
  };

  it('sends all of them to the server', async () => {
    await deleteThree(renderPendingDelete());
    await wait(20000);

    expect([...sent].sort()).toEqual(['coffee', 'lunch', 'taxi']);
  });

  it('hides each row at once, without waiting for the previous delete', async () => {
    await deleteThree(renderPendingDelete());

    expect(rows()).toEqual(['rent']);
  });

  it('does not refetch while a delete is still unsent', async () => {
    const refetch = vi.spyOn(queryClient, 'invalidateQueries');

    await deleteThree(renderPendingDelete());
    await wait(2000);
    expect(refetch).not.toHaveBeenCalled();

    await wait(20000);
    expect(refetch).toHaveBeenCalled();
  });

  it('brings back only the failed row and says so', async () => {
    await deleteThree(renderPendingDelete(), 'fail');
    await wait(2000);

    expect(rows()).toEqual(['coffee', 'rent']);
    expect(alertError).toHaveBeenCalledWith('messages.deleteError');
  });

  it('undoes only the latest one', async () => {
    const hook = renderPendingDelete();

    await deleteThree(hook);
    act(() => hook.result.current.undoDelete());
    await wait(20000);

    expect(rows()).toEqual(['lunch', 'rent']);
    expect([...sent].sort()).toEqual(['coffee', 'taxi']);
  });
});

it('sends the waiting delete when the page is left', async () => {
  const hook = renderPendingDelete();

  act(() => void hook.result.current.triggerDelete(transaction('coffee'), serverDelete('coffee', 10)));
  await wait(100);
  expect(sent).toEqual([]);

  hook.unmount();
  await wait(100);
  expect(sent).toEqual(['coffee']);
});
