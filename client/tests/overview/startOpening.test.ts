import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { queryKeys } from '@/constants/queryKeys';
import { openingStaleTime } from '@/hooks/common/openingData';
import { startOpening } from '@/pages/Overview/opening/startOpening';
import { AccountDto } from '@/types/Account';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/api/axios', () => ({ default: { get } }));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));

const ESSENTIALS = [
  '/api/auth/me',
  '/api/accounts',
  '/api/payment-methods',
  '/api/transactions/count',
];
const MONTH_DATA = [
  '/api/transactions',
  '/api/categories',
  '/api/budgets',
  '/api/transactions/review-count',
  '/api/transactions/category-trends',
];

const main = { _id: 'main', isPrimary: true, balance: 100 } as AccountDto;
const savings = { _id: 'savings', isPrimary: false, balance: 7 } as AccountDto;

let releaseAccounts: () => void;

const sent = () => get.mock.calls.map(([url]) => url as string);
const sentPaths = () => sent().map(url => url.split('?')[0]);
const settle = () => new Promise(resolve => setTimeout(resolve, 20));

const open = (path = '/overview', hasCompletedOnboarding = true) => {
  window.history.pushState({}, '', path);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  startOpening(queryClient, { hasCompletedOnboarding, recentRowLimit: 5 });

  return queryClient;
};

beforeEach(() => {
  const accountsReleased = new Promise<void>(resolve => {
    releaseAccounts = resolve;
  });
  localStorage.clear();
  get.mockReset();
  // Only the accounts ever answer: nothing else may hold up the rest.
  get.mockImplementation((url: string) =>
    url === '/api/accounts'
      ? accountsReleased.then(() => ({ data: { success: true, data: [savings, main] } }))
      : new Promise(() => {})
  );
});

describe('opening the app on the overview', () => {
  it('sends everything that needs no account at once, the essentials first', () => {
    open();

    expect(sentPaths()).toEqual([...ESSENTIALS, ...MONTH_DATA]);
  });

  it('sends the rest as soon as the accounts arrive, for the main account, each request once', async () => {
    open();
    releaseAccounts();
    await settle();

    expect(sentPaths().slice(ESSENTIALS.length + MONTH_DATA.length)).toEqual([
      `/api/accounts/${main._id}/forecast`,
      '/api/transactions/summary',
      '/api/transactions/calendar',
      '/api/transactions',
      `/api/accounts/${main._id}/linked-transactions`,
    ]);
    expect(new Set(sent()).size).toBe(sent().length);
    expect(sent().some(url => url.includes(savings._id))).toBe(false);
  });

  it('asks for the timeline instead of the calendar when that is the view left open', async () => {
    localStorage.setItem('lyra_overview_money_view', 'timeline');
    open();
    releaseAccounts();
    await settle();

    expect(sentPaths()).toContain('/api/transactions/timeline');
    expect(sentPaths()).not.toContain('/api/transactions/calendar');
  });

  it('loads the overview from the home address too, which sends signed in people there', () => {
    open('/');

    expect(sentPaths()).toEqual([...ESSENTIALS, ...MONTH_DATA]);
  });

  it('asks only for the essentials during first run and when another screen opens', async () => {
    open('/overview', false);
    releaseAccounts();
    await settle();
    expect(sentPaths()).toEqual(ESSENTIALS);

    get.mockClear();
    open('/transactions');
    await settle();
    expect(sentPaths()).toEqual(ESSENTIALS);
  });
});

describe('a screen that mounts right after the opening', () => {
  const mountAccounts = (queryClient: QueryClient) =>
    new QueryObserver(queryClient, {
      queryKey: queryKeys.accounts(),
      queryFn: () => get('/api/accounts'),
      staleTime: openingStaleTime,
    }).subscribe(() => {});

  const timesAskedForAccounts = () => sent().filter(url => url === '/api/accounts').length;

  const openAndSettle = async () => {
    const queryClient = open('/transactions');
    releaseAccounts();
    await settle();

    return queryClient;
  };

  it('uses the answer instead of asking again', async () => {
    mountAccounts(await openAndSettle());

    expect(timesAskedForAccounts()).toBe(1);
  });

  it('asks again once something changed the data', async () => {
    const queryClient = await openAndSettle();
    await queryClient.invalidateQueries({ queryKey: queryKeys.accounts() });
    mountAccounts(queryClient);

    expect(timesAskedForAccounts()).toBe(2);
  });
});
