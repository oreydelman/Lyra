import { fromCents } from '@lyra/shared';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { ITransactionPopulated } from '../../types/Transaction';
import {
  CalendarBalanceContext,
  CalendarDay,
  CalendarEvent,
  DatedCalendarEvent,
} from '../../types/TransactionCalendar';
import { getEffectiveBalanceDate, isPaidByCardBill } from '../../utils/transaction';
import { buildDailyBalances } from './buildDailyBalances';

dayjs.extend(utc);

const KIND_ORDER: Record<CalendarEvent['kind'], number> = { income: 0, cardBill: 1, expense: 2 };

export const buildCalendarDays = (
  transactions: ITransactionPopulated[],
  from: Dayjs,
  to: Dayjs,
  accountId?: string,
  balanceContext?: CalendarBalanceContext
): CalendarDay[] => {
  const rangeDays = listDays(from, to);
  const eventsByDate = groupEventsByDate(transactions, from, to, accountId);
  const balances =
    accountId && balanceContext
      ? buildDailyBalances(transactions, rangeDays, accountId, balanceContext)
      : new Map<string, number>();

  return rangeDays.map(day => {
    const date = day.format('YYYY-MM-DD');
    const balance = balances.get(date);

    return {
      date,
      balance: balance === undefined ? null : fromCents(balance),
      isProjected: !!balanceContext && day.startOf('day').toDate() > balanceContext.now,
      events: toSortedEvents(eventsByDate.get(date) ?? new Map()),
    };
  });
};

export const flattenEvents = (days: CalendarDay[]): DatedCalendarEvent[] =>
  days.flatMap(day => day.events.map(event => ({ date: day.date, event })));

const listDays = (from: Dayjs, to: Dayjs) => {
  const days: Dayjs[] = [];

  for (let day = from.startOf('day'); !day.isAfter(to, 'day'); day = day.add(1, 'day')) {
    days.push(day);
  }

  return days;
};

const groupEventsByDate = (
  transactions: ITransactionPopulated[],
  from: Dayjs,
  to: Dayjs,
  accountId?: string
) => {
  const eventsByDate = new Map<string, Map<string, CalendarEvent>>();

  for (const tx of transactions) {
    if (!isCalendarCandidate(tx, accountId)) {
      continue;
    }

    const effectiveDate = dayjs.utc(getEffectiveBalanceDate(tx));

    if (effectiveDate.isBefore(from, 'day') || effectiveDate.isAfter(to, 'day')) {
      continue;
    }

    const dateKey = effectiveDate.format('YYYY-MM-DD');
    const dayEvents = eventsByDate.get(dateKey) ?? new Map<string, CalendarEvent>();

    addToDay(dayEvents, tx);
    eventsByDate.set(dateKey, dayEvents);
  }

  return eventsByDate;
};

const isCalendarCandidate = (tx: ITransactionPopulated, accountId?: string) => {
  if (!tx.date || (tx.type !== 'Income' && tx.type !== 'Expense')) {
    return false;
  }

  return !accountId || tx.account?._id.toString() === accountId;
};

const signedAmount = (tx: ITransactionPopulated) => (tx.type === 'Income' ? tx.amount : -tx.amount);

const addToDay = (dayEvents: Map<string, CalendarEvent>, tx: ITransactionPopulated) => {
  if (!isPaidByCardBill(tx)) {
    const id = String(tx._id);
    dayEvents.set(id, {
      id,
      kind: tx.type === 'Income' ? 'income' : 'expense',
      name: tx.name ?? '',
      amount: tx.amount,
      isVirtual: !!tx.isVirtual,
      paymentMethodType: tx.paymentMethod?.type ?? null,
      lastFourDigits: null,
      transactionCount: 1,
    });

    return;
  }

  const paymentMethod = tx.paymentMethod!;
  const billId = `bill-${String(paymentMethod._id)}`;
  const bill = dayEvents.get(billId);

  // Bills accumulate a signed total so refunds on the card reduce the charge.
  if (bill) {
    bill.amount += -signedAmount(tx);
    bill.transactionCount += 1;
    bill.isVirtual = bill.isVirtual && !!tx.isVirtual;

    return;
  }

  dayEvents.set(billId, {
    id: billId,
    kind: 'cardBill',
    name: paymentMethod.name ?? paymentMethod.type,
    amount: -signedAmount(tx),
    isVirtual: !!tx.isVirtual,
    paymentMethodType: paymentMethod.type,
    lastFourDigits: paymentMethod.lastFourDigits ?? null,
    transactionCount: 1,
  });
};

const toSortedEvents = (events: Map<string, CalendarEvent>): CalendarEvent[] =>
  [...events.values()]
    .map(event => ({ ...event, amount: fromCents(event.amount) }))
    .sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || b.amount - a.amount);
