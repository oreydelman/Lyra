import { fromCents, toCents } from '@lyra/shared';

import { ExpandedTransactionDto } from '@/types/Transaction';
import { getIsraelDate } from '@/utils/israelToday';

export interface DaySummary {
  expenseTotal: number;
  transactionCount: number;
  firstTransactionId: string;
}

export interface TransactionDayGroup {
  dayKey: string;
  transactions: ExpandedTransactionDto[];
  expenseTotal: number;
  // Counted over the whole month, so a day split across pages is not mistaken for a single one.
  transactionCount: number;
  isContinued: boolean;
}

interface DayGroupOptions {
  // Totals come from the whole month, so a day split across pages still shows its full amount.
  summaries: Map<string, DaySummary>;
  isLaterPage: boolean;
}

export const groupTransactionsByDay = (
  transactions: ExpandedTransactionDto[],
  { summaries, isLaterPage }: DayGroupOptions
): TransactionDayGroup[] =>
  splitByDay(transactions).map(([dayKey, dayTransactions], index) => {
    const summary = summaries.get(dayKey);
    const startsLaterPage = isLaterPage && index === 0;

    return {
      dayKey,
      transactions: putAwaitingApprovalFirst(dayTransactions),
      expenseTotal: summary?.expenseTotal ?? 0,
      transactionCount: summary?.transactionCount ?? dayTransactions.length,
      isContinued:
        startsLaterPage &&
        !!summary &&
        summary.firstTransactionId !== getSourceId(dayTransactions[0]),
    };
  });

export const summarizeDays = (transactions: ExpandedTransactionDto[]): Map<string, DaySummary> =>
  new Map(
    splitByDay(transactions).map(([dayKey, dayTransactions]) => [
      dayKey,
      {
        expenseTotal: sumExpenses(dayTransactions),
        transactionCount: dayTransactions.length,
        firstTransactionId: getSourceId(dayTransactions[0]),
      },
    ])
  );

export const getTransactionDayKey = (tx: ExpandedTransactionDto): string =>
  tx.date ? getIsraelDate(new Date(tx.date)) : '';

export const formatDayLabel = (dayKey: string, locale: string): string => {
  if (!dayKey) {
    return '';
  }

  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(
    new Date(`${dayKey}T00:00:00Z`)
  );
  const [, month, day] = dayKey.split('-');

  return `${weekday} · ${day}/${month}`;
};

// Sorting is stable, so each part keeps its newest-first order.
const putAwaitingApprovalFirst = (transactions: ExpandedTransactionDto[]) =>
  [...transactions].sort((a, b) => Number(!!b.isAwaitingApproval) - Number(!!a.isAwaitingApproval));

const splitByDay = (transactions: ExpandedTransactionDto[]) => {
  const days = new Map<string, ExpandedTransactionDto[]>();

  collapseTransferLegs(transactions)
    .sort(compareNewestFirst)
    .forEach(tx => {
      const dayKey = getTransactionDayKey(tx);
      const dayTransactions = days.get(dayKey);

      if (dayTransactions) {
        dayTransactions.push(tx);
      } else {
        days.set(dayKey, [tx]);
      }
    });

  return [...days];
};

// The API returns a transfer as an outgoing and an incoming leg, while the list shows it once.
const collapseTransferLegs = (transactions: ExpandedTransactionDto[]) => {
  const bySourceId = new Map<string, ExpandedTransactionDto>();

  transactions.forEach(tx => {
    if (!bySourceId.has(getSourceId(tx))) {
      bySourceId.set(getSourceId(tx), tx);
    }
  });

  return [...bySourceId.values()];
};

const compareNewestFirst = (a: ExpandedTransactionDto, b: ExpandedTransactionDto) =>
  toTime(b.date) - toTime(a.date) || toTime(b.createdAt) - toTime(a.createdAt);

const toTime = (value?: string) => (value ? new Date(value).getTime() : 0);

const getSourceId = (tx: ExpandedTransactionDto) => tx.originalId ?? tx._id;

const sumExpenses = (transactions: ExpandedTransactionDto[]) =>
  fromCents(
    transactions
      .filter(tx => tx.type === 'Expense')
      .reduce((cents, tx) => cents + toCents(tx.amount), 0)
  );
