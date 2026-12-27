import { QueryClient, QueryObserver } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { queryKeys } from '@/constants/queryKeys';
import { openingStaleTime } from '@/hooks/common/openingData';
import { recallAccountId, rememberAccount } from '@/pages/Overview/opening/rememberedAccount';
import { startOpening } from '@/pages/Overview/opening/startOpening';
import { AccountDto } from '@/types/Account';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/api/axios', () => ({ default: { get } }));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));

const HOME = 'workspace-home';
const ROW_LIMIT = 5;
const ESSENTIALS = [
  '/api/auth/me',
  '/api/accounts',
  '/api/payment-methods',
  '/api/transactions/count',
];

const main = { _id: 'main', isPrimary: true, balance: 100 } as AccountDto;
const savings = { _id: 'savings', isPrimary: false, balance: 7 } as AccountDto;

let answers: Record<string, unknown>;
let release: () => void;

const answerFor = (url: string) => ({ data: { success: true, data: answers[url] ?? { url } } });

const holdAnswers = () => {
  const released = new Promise<void>(resolve => {
    release = resolve;
  });
  get.mockImplementation((url: string) => released.then(() => answerFor(url)));
};

const sent = () => get.mock.calls.map(([url]) => url as string);
const sentPaths = () => sent().map(url => url.split('?')[0]);
const settle = () => new Promise(resolve => setTimeout(resolve, 20));

const open = (path = '/overview') => {
  window.history.pushState({}, '', path);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  startOpening(queryClient, HOME, ROW_LIMIT);

  return queryClient;
};

beforeEach(() => {
  localStorage.clear();
  get.mockReset();
  answers = {
    '/api/accounts': [savings, main],
    '/api/transactions/count': { total: 3, recurringTemplates: 0 },
  };
  holdAnswers();
});

describe('opening the app on the overview', () => {
  it('sends everything at once, before the first answer, when the account is remembered', async () => {
    rememberAccount({ workspaceId: HOME, accountId: main._id });
    open();

    expect(sentPaths().slice(0, 4)).toEqual(ESSENTIALS);
    expect(sentPaths()).toEqual(
      expect.arrayContaining([
        '/api/transactions/summary',
        '/api/transactions/calendar',
        '/api/transactions',
        '/api/transactions/category-trends',
        '/api/transactions/review-count',
        '/api/categories',
        '/api/budgets',
        `/api/accounts/${main._id}/linked-transactions`,
        `/api/accounts/${main._id}/forecast`,
      ])
    );

    const sentBeforeAnswers = sent().length;
    release();
    await settle();

    expect(sent()).toHaveLength(sentBeforeAnswers);
    expect(new Set(sent()).size).toBe(sentBeforeAnswers);
  });

  it('stores the early forecast under the balance that came with the accounts', async () => {
    rememberAccount({ workspaceId: HOME, accountId: main._id });
    const queryClient = open();
    release();
    await settle();

    const now = dayjs();
    const key = queryKeys.balanceForecast(now.year(), now.month() + 1, main);
    expect(queryClient.getQueryData(key)).toMatchObject({ success: true });
  });

  it('waits for the accounts the first time, then loads the main one and remembers it', async () => {
    open();
    expect(sentPaths()).toEqual(ESSENTIALS);

    release();
    await settle();

    expect(sentPaths()).toContain(`/api/accounts/${main._id}/forecast`);
    expect(sentPaths()).toContain('/api/transactions/summary');
    expect(recallAccountId(HOME)).toBe(main._id);
  });

  it('loads the new main account after it changed, and never uses one from another household', async () => {
    rememberAccount({ workspaceId: HOME, accountId: savings._id });
    open();
    release();
    await settle();

    expect(sent().filter(url => url.includes(`accountId=${main._id}`))).not.toHaveLength(0);
    expect(recallAccountId(HOME)).toBe(main._id);
    expect(recallAccountId('workspace-shared')).toBeUndefined();
  });

  it('loads nothing for the overview while someone has no transactions yet', async () => {
    answers['/api/transactions/count'] = { total: 0, recurringTemplates: 0 };
    open();
    release();
    await settle();

    expect(sentPaths()).toEqual(ESSENTIALS);
    expect(recallAccountId(HOME)).toBeUndefined();
  });

  it('asks only for the essentials when another screen opens', async () => {
    rememberAccount({ workspaceId: HOME, accountId: main._id });
    open('/transactions');
    release();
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

  it('uses the answer instead of asking again', async () => {
    const queryClient = open('/transactions');
    release();
    await settle();
    mountAccounts(queryClient);

    expect(timesAskedForAccounts()).toBe(1);
  });

  it('asks again once something changed the data', async () => {
    const queryClient = open('/transactions');
    release();
    await settle();
    await queryClient.invalidateQueries({ queryKey: queryKeys.accounts() });
    mountAccounts(queryClient);

    expect(timesAskedForAccounts()).toBe(2);
  });
});
