import { fromCents } from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { IPaymentMethod } from '../../models/PaymentMethod';
import {
  CashTimelineEntry,
  TimelineBillPart,
  TimelineCard,
  UnspentBudget,
} from '../../types/CashTimeline';
import { ITransactionPopulated } from '../../types/Transaction';
import { getCardChargeDate, isPaidByCardBill } from '../../utils/transaction';
import { BalanceAnchor, isStillExpected, toBalanceDeltas } from '../balance/ledger';
import { NOTHING_UNSPENT } from './estimateUnspentBudget';

dayjs.extend(utc);

interface CashTimelineInput {
  transactions: ITransactionPopulated[];
  accountId: string;
  anchor: BalanceAnchor;
  lastDay: string;
  // By budget month. The money leaves with that month's bill of the main card.
  unspentBudgets: Map<string, UnspentBudget>;
  mainCard?: IPaymentMethod;
}

interface Movement {
  tx: ITransactionPopulated;
  amount: number;
  date: string;
  isOverdue: boolean;
}

interface CardBill {
  id: string;
  date: string;
  card: IPaymentMethod;
  movements: Movement[];
  unspentBudget: UnspentBudget;
}

type WithoutBalance<Entry> = Entry extends unknown ? Omit<Entry, 'balance'> : never;

interface UnbalancedRow {
  cents: number;
  entry: WithoutBalance<CashTimelineEntry>;
}

// Everything still expected to enter or leave the account, by the same rules as its balance, plus
// what is left in the budgets. Adding it all up gives the balance after each row.
export const buildCashTimeline = (input: CashTimelineInput): CashTimelineEntry[] => {
  const movements = listUpcomingMovements(input);
  const onCardBill = (movement: Movement) => !movement.isOverdue && isPaidByCardBill(movement.tx);

  const rows = [
    ...movements.filter(movement => !onCardBill(movement)).map(toTransactionRow),
    ...listCardBills(movements.filter(onCardBill), input).map(toCardBillRow),
    ...listBudgetsWithoutCard(input),
  ].filter(({ cents }) => cents !== 0);

  return addBalances(rows.sort(byDayWithChargesFirst), input.anchor.currentBalance);
};

const toDayKey = (date: Date) => dayjs.utc(date).format('YYYY-MM-DD');

const listUpcomingMovements = ({
  transactions,
  accountId,
  anchor,
  lastDay,
}: CashTimelineInput): Movement[] =>
  transactions
    .flatMap(tx =>
      toBalanceDeltas([tx], accountId)
        .filter(delta => isStillExpected(delta, anchor))
        .map(({ amount, effectiveDate }) => {
          const isOverdue = effectiveDate <= anchor.now;

          return {
            tx,
            amount,
            date: toDayKey(isOverdue ? anchor.now : effectiveDate),
            isOverdue,
          };
        })
    )
    .filter(({ date }) => date <= lastDay);

const listCardBills = (movements: Movement[], input: CashTimelineInput): CardBill[] => {
  const bills = new Map<string, CardBill>();
  const findOrStartBill = (card: IPaymentMethod, date: string): CardBill => {
    const id = `bill-${String(card._id)}-${date}`;
    const bill = bills.get(id) ?? { id, date, card, movements: [], unspentBudget: NOTHING_UNSPENT };
    bills.set(id, bill);

    return bill;
  };

  movements.forEach(movement =>
    findOrStartBill(movement.tx.paymentMethod!, movement.date).movements.push(movement)
  );

  const { mainCard } = input;

  if (mainCard) {
    listUpcomingBudgets(input, month => toChargeDay(month, mainCard)).forEach(({ date, budget }) => {
      findOrStartBill(mainCard, date).unspentBudget = budget;
    });
  }

  return [...bills.values()];
};

const listBudgetsWithoutCard = (input: CashTimelineInput): UnbalancedRow[] =>
  input.mainCard
    ? []
    : listUpcomingBudgets(input, toLastDay).map(({ budgetMonth, date, budget }) => ({
        cents: -budget.amount,
        entry: {
          id: `unspent-${budgetMonth}`,
          kind: 'unspentBudget',
          date,
          amount: fromCents(-budget.amount),
          budgetMonth,
          unspentBudget: toShekels(budget),
        },
      }));

const listUpcomingBudgets = (
  { unspentBudgets, anchor, lastDay }: CashTimelineInput,
  dayOf: (budgetMonth: string) => string
) =>
  [...unspentBudgets]
    .map(([budgetMonth, budget]) => ({ budgetMonth, budget, date: dayOf(budgetMonth) }))
    .filter(({ date }) => date > toDayKey(anchor.now) && date <= lastDay);

const toLastDay = (month: string) => dayjs.utc(`${month}-01`).endOf('month').format('YYYY-MM-DD');

// Whatever is bought on the last day of a month is always on the bill of that month.
const toChargeDay = (budgetMonth: string, { billingDay }: IPaymentMethod) =>
  toDayKey(getCardChargeDate(new Date(toLastDay(budgetMonth)), billingDay!));

const toTransactionRow = ({ tx, amount, date, isOverdue }: Movement): UnbalancedRow => ({
  cents: amount,
  entry: {
    id: String(tx._id),
    kind: 'transaction',
    date,
    amount: fromCents(amount),
    transaction: { ...tx, amount: fromCents(tx.amount) },
    isOverdue,
  },
});

const toCardBillRow = ({ id, date, card, movements, unspentBudget }: CardBill): UnbalancedRow => {
  const cents = sumAmounts(movements) - unspentBudget.amount;

  return {
    cents,
    entry: {
      id,
      kind: 'cardBill',
      date,
      amount: fromCents(cents),
      budgetMonth: dayjs.utc(date).subtract(1, 'month').format('YYYY-MM'),
      card: toTimelineCard(card),
      purchases: toBillPart(movements.filter(({ tx }) => !tx.templateId)),
      recurring: toBillPart(movements.filter(({ tx }) => !!tx.templateId)),
      unspentBudget: toShekels(unspentBudget),
    },
  };
};

const toTimelineCard = (card: IPaymentMethod): TimelineCard => ({
  id: String(card._id),
  name: card.name,
  type: card.type,
  key: card.key,
  lastFourDigits: card.lastFourDigits ?? null,
});

const toBillPart = (movements: Movement[]): TimelineBillPart => ({
  amount: fromCents(sumAmounts(movements)),
  count: movements.length,
});

const toShekels = ({ amount, categories }: UnspentBudget): UnspentBudget => ({
  amount: fromCents(amount),
  categories: categories.map(category => ({ ...category, amount: fromCents(category.amount) })),
});

const sumAmounts = (movements: Movement[]) =>
  movements.reduce((sum, { amount }) => sum + amount, 0);

const isOverdue = ({ entry }: UnbalancedRow) => entry.kind === 'transaction' && entry.isOverdue;

// Charges come before income on the same day, so the lowest balance is never shown too high.
const byDayWithChargesFirst = (a: UnbalancedRow, b: UnbalancedRow) =>
  a.entry.date.localeCompare(b.entry.date) ||
  Number(a.cents > 0) - Number(b.cents > 0) ||
  Number(isOverdue(b)) - Number(isOverdue(a)) ||
  Math.abs(b.cents) - Math.abs(a.cents);

const addBalances = (rows: UnbalancedRow[], currentBalance: number): CashTimelineEntry[] => {
  let balance = currentBalance;

  return rows.map(({ cents, entry }) => {
    balance += cents;

    return { ...entry, balance: fromCents(balance) };
  });
};
