import { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/constants/queryKeys';
import { ApiResponse, PaginationMeta } from '@/hooks/common/useFetch';
import { ExpandedTransactionDto, TransactionDto } from '@/types/Transaction';

type TransactionsResponse = ApiResponse<{ data: TransactionDto[]; pagination?: PaginationMeta }>;

type TransactionsPage = { data: TransactionDto[] };

// The phone list keeps its pages next to their params instead of wrapping them in an ApiResponse.
type InfiniteTransactions = { pages: TransactionsPage[]; pageParams: unknown[] };

type CachedList = TransactionsResponse | InfiniteTransactions | undefined;

type CacheSnapshot = [readonly unknown[], CachedList][];

// The transactions page shows the row grayed out until the delete lands; every other list drops it.
export const markTransactionPendingDelete = (queryClient: QueryClient, transactionId: string) => {
  const snapshot: CacheSnapshot = [];
  const queries = queryClient.getQueriesData<CachedList>({
    queryKey: queryKeys.allTransactions(),
  });

  for (const [key, cached] of queries) {
    snapshot.push([key, cached ? structuredClone(cached) : undefined]);

    const update = isTransactionsPageKey(key) ? markRows : removeRows;

    if (isInfiniteList(cached)) {
      queryClient.setQueryData(key, updateInfiniteList(cached, update, transactionId));
    } else if (isPagedList(cached)) {
      queryClient.setQueryData(key, updatePagedList(cached, update, transactionId));
    }
  }

  return () => snapshot.forEach(([key, cached]) => queryClient.setQueryData(key, cached));
};

// Keys are ['transactions', filters] for the table and ['transactions', 'infinite', filters] for the phone list.
const isTransactionsPageKey = (key: readonly unknown[]) =>
  key[1] === 'infinite' || (typeof key[1] === 'object' && key[1] !== null);

const isInfiniteList = (cached: CachedList): cached is InfiniteTransactions =>
  Array.isArray((cached as InfiniteTransactions | undefined)?.pages);

const isPagedList = (cached: CachedList): cached is TransactionsResponse =>
  Array.isArray((cached as TransactionsResponse | undefined)?.data?.data);

const isRow = (row: TransactionDto, transactionId: string) =>
  row._id === transactionId || (row as ExpandedTransactionDto).originalId === transactionId;

const markRows = (rows: TransactionDto[], transactionId: string) =>
  rows.map(row => (isRow(row, transactionId) ? { ...row, isPendingDelete: true } : row));

const removeRows = (rows: TransactionDto[], transactionId: string) =>
  rows.filter(row => !isRow(row, transactionId));

const updatePagedList = (
  response: TransactionsResponse,
  update: (rows: TransactionDto[], transactionId: string) => TransactionDto[],
  transactionId: string
): TransactionsResponse => {
  const { data: rows, pagination } = response.data;
  const updated = update(rows, transactionId);
  const removedCount = rows.length - updated.length;

  return {
    ...response,
    data: {
      ...response.data,
      data: updated,
      pagination: pagination
        ? { ...pagination, total: Math.max(0, pagination.total - removedCount) }
        : undefined,
    },
  };
};

const updateInfiniteList = (
  cached: InfiniteTransactions,
  update: (rows: TransactionDto[], transactionId: string) => TransactionDto[],
  transactionId: string
): InfiniteTransactions => ({
  ...cached,
  pages: cached.pages.map(page => ({ ...page, data: update(page.data, transactionId) })),
});
