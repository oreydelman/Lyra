import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import { markTransactionPendingDelete } from '@/hooks/common/transactionCacheSnapshot';

const rowsOf = (...ids: string[]) => ids.map(_id => ({ _id }));

const pagedList = (ids: string[], total: number) => ({ data: { data: rowsOf(...ids), pagination: { total } } });

const PAGED_KEY = ['transactions', { month: 12 }];
const OTHER_MONTH_KEY = ['transactions', { month: 11 }];
const PHONE_KEY = ['transactions', 'infinite', { month: 12 }];
const RECENT_KEY = ['transactions', 'recent', 'account-1', 5];

const flagged = (rows: { _id: string; isPendingDelete?: boolean }[]) =>
  rows.filter(row => row.isPendingDelete).map(row => row._id);

describe('marking a deleted transaction in the cached lists', () => {
  const cacheWithLists = () => {
    const client = new QueryClient();

    client.setQueryData(PAGED_KEY, pagedList(['coffee', 'rent'], 2));
    client.setQueryData(OTHER_MONTH_KEY, pagedList(['bus', 'gym'], 2));
    client.setQueryData(PHONE_KEY, {
      pages: [{ data: rowsOf('coffee') }, { data: rowsOf('rent') }],
      pageParams: [1, 2],
    });
    client.setQueryData(RECENT_KEY, pagedList(['coffee', 'rent'], 2));

    return client;
  };

  it('keeps the row in the transactions table, flagged as pending', () => {
    const client = cacheWithLists();

    markTransactionPendingDelete(client, 'coffee');

    const table = client.getQueryData<ReturnType<typeof pagedList>>(PAGED_KEY)!;
    expect(flagged(table.data.data)).toEqual(['coffee']);
    expect(table.data.pagination.total).toBe(2);
  });

  it('flags the row in the phone list, whose data is split into pages', () => {
    const client = cacheWithLists();

    markTransactionPendingDelete(client, 'coffee');

    const phone = client.getQueryData<{ pages: { data: { _id: string; isPendingDelete?: boolean }[] }[] }>(PHONE_KEY)!;
    expect(flagged(phone.pages.flatMap(page => page.data))).toEqual(['coffee']);
  });

  it('removes the row from lists that cannot show it grayed out', () => {
    const client = cacheWithLists();

    markTransactionPendingDelete(client, 'coffee');

    const recent = client.getQueryData<ReturnType<typeof pagedList>>(RECENT_KEY)!;
    expect(recent.data.data.map(row => row._id)).toEqual(['rent']);
    expect(recent.data.pagination.total).toBe(1);
  });

  it('leaves the count of a list that never held the row alone', () => {
    const client = cacheWithLists();

    markTransactionPendingDelete(client, 'coffee');

    const otherMonth = client.getQueryData<ReturnType<typeof pagedList>>(OTHER_MONTH_KEY)!;
    expect(otherMonth.data.pagination.total).toBe(2);
    expect(flagged(otherMonth.data.data)).toEqual([]);
  });

  it('puts every list back when restored', () => {
    const client = cacheWithLists();
    const before = structuredClone(client.getQueryData(RECENT_KEY));

    const restore = markTransactionPendingDelete(client, 'coffee');
    restore();

    expect(client.getQueryData(RECENT_KEY)).toEqual(before);
    expect(flagged(client.getQueryData<ReturnType<typeof pagedList>>(PAGED_KEY)!.data.data)).toEqual([]);
  });
});
