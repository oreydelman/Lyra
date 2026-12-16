import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DeleteRequest } from '@/hooks/common/useDeleteSender';
import { usePendingDelete } from '@/hooks/common/usePendingDelete';
import { ExpandedTransactionDto } from '@/types/Transaction';

const alertError = vi.fn();

// New functions on every render, as the real provider returns them.
vi.mock('@/providers/SnackbarProvider', () => ({
  useSnackbar: () => ({ alertError: (message: string) => alertError(message) }),
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/api/axios', () => ({
  default: { request: ({ url }: { url: string }) => serverDelete(url) },
}));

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

const replies = new Map<string, { ms: number; outcome: 'ok' | 'fail' }>();

const serverDelete = (id: string) => {
  const { ms, outcome } = replies.get(id) ?? { ms: 10, outcome: 'ok' };

  return new Promise<void>((resolve, reject) =>
    setTimeout(() => {
      if (outcome === 'fail') {
        reject(new Error('500'));

        return;
      }

      sent.push(id);
      resolve();
    }, ms)
  );
};

const deleteRequest = (id: string) => ({ method: 'DELETE' as const, url: id });

beforeEach(() => {
  vi.useFakeTimers();
  sent.length = 0;
  replies.clear();
  alertError.mockClear();
  queryClient = new QueryClient();
  queryClient.setQueryData(LIST_KEY, {
    data: { data: ['coffee', 'taxi', 'lunch', 'rent'].map(_id => ({ _id })) },
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('deleting several rows quickly', () => {
  const deleteThree = async (hook: ReturnType<typeof renderPendingDelete>, coffee = 'ok') => {
    const remove = async (id: string, ms: number, outcome: 'ok' | 'fail' = 'ok') => {
      replies.set(id, { ms, outcome });
      act(() => hook.result.current.triggerDelete(transaction(id), deleteRequest(id)));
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

  act(() => hook.result.current.triggerDelete(transaction('coffee'), deleteRequest('coffee')));
  await wait(100);
  expect(sent).toEqual([]);

  hook.unmount();
  await wait(100);
  expect(sent).toEqual(['coffee']);
});

describe('closing the page during the undo window', () => {
  const closePageAfterDeleting = async (request: DeleteRequest) => {
    const send = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('fetch', send);
    const hook = renderPendingDelete();

    act(() => hook.result.current.triggerDelete(transaction('coffee'), request));
    await wait(100);
    act(() => void window.dispatchEvent(new Event('beforeunload')));

    return send;
  };

  it.each<DeleteRequest>([
    { method: 'DELETE', url: '/transactions/coffee' },
    { method: 'POST', url: '/templates/1/deactivate-from', data: { fromDate: '2026-11-01' } },
  ])('sends the chosen $method request', async request => {
    const send = await closePageAfterDeleting(request);

    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toContain(request.url);
    expect(send.mock.calls[0][1]).toMatchObject({ method: request.method, keepalive: true });
    expect(send.mock.calls[0][1].body).toBe(request.data && JSON.stringify(request.data));
  });
});
