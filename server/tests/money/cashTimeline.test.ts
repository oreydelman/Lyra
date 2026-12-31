import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { Types } from 'mongoose';
import { describe, expect, it } from 'vitest';

import { IPaymentMethod } from '../../src/models/PaymentMethod';
import { buildCashTimeline } from '../../src/services/transactions/buildCashTimeline';
import { buildDailyBalances } from '../../src/services/transactions/buildDailyBalances';
import {
  CashTimelineEntry,
  TimelineCardBill,
  TimelineTransaction,
  UnspentBudget,
} from '../../src/types/CashTimeline';
import { ITransactionPopulated } from '../../src/types/Transaction';
import {
  ACCOUNT_ID,
  creditCard,
  day,
  expense,
  income,
  OTHER_ACCOUNT_ID,
  transfer,
} from '../balance/fixtures';

dayjs.extend(utc);

const NOW = new Date('2026-11-10T12:00:00.000Z');
const visa = creditCard(10);
const TEMPLATE = new Types.ObjectId();

const unspent = (shekels: number): UnspentBudget => ({
  amount: shekels * 100,
  categories: [{ categoryId: 'food', name: 'Food', amount: shekels * 100 }],
});

interface Options {
  balance?: number;
  lastDay?: string;
  now?: Date;
  checkpointDate?: Date;
  budgets?: Record<string, number>;
  mainCard?: IPaymentMethod;
  accountId?: string;
}

const build = (transactions: ITransactionPopulated[], options: Options = {}) =>
  buildCashTimeline({
    transactions,
    accountId: options.accountId ?? ACCOUNT_ID,
    anchor: {
      currentBalance: (options.balance ?? 1000) * 100,
      now: options.now ?? NOW,
      checkpointDate: options.checkpointDate,
    },
    lastDay: options.lastDay ?? '2026-12-31',
    unspentBudgets: new Map(
      Object.entries(options.budgets ?? {}).map(([month, amount]) => [month, unspent(amount)])
    ),
    mainCard: options.mainCard,
  });

const summarize = (entries: CashTimelineEntry[]) =>
  entries.map(({ date, amount, balance }) => `${date} ${amount} -> ${balance}`);

const onlyBill = (entries: CashTimelineEntry[]) => {
  expect(entries).toHaveLength(1);
  expect(entries[0].kind).toBe('cardBill');

  return entries[0] as TimelineCardBill;
};

describe('cash timeline: the balance after each row', () => {
  it('starts from the current balance and walks forward by date', () => {
    const entries = build([
      income(500, '2026-12-01'),
      expense(200, '2026-11-20'),
      expense(50.5, '2026-11-12'),
    ]);

    expect(summarize(entries)).toEqual([
      '2026-11-12 -50.5 -> 949.5',
      '2026-11-20 -200 -> 749.5',
      '2026-12-01 500 -> 1249.5',
    ]);
  });

  it('puts charges before income on the same day, the largest first', () => {
    const entries = build([
      income(900, '2026-11-15'),
      expense(100, '2026-11-15'),
      expense(300, '2026-11-15'),
    ]);

    expect(summarize(entries)).toEqual([
      '2026-11-15 -300 -> 700',
      '2026-11-15 -100 -> 600',
      '2026-11-15 900 -> 1500',
    ]);
  });

  it('leaves out what the current balance already includes, up to today', () => {
    expect(build([expense(10, '2026-11-09'), expense(10, '2026-11-10')])).toEqual([]);
  });

  it('stops at the last day', () => {
    const entries = build([expense(10, '2026-12-31'), expense(10, '2027-01-01')]);

    expect(entries.map(({ date }) => date)).toEqual(['2026-12-31']);
  });

  it('adds up to the agora', () => {
    const rows = Array.from({ length: 30 }, (_, index) =>
      expense(0.1, `2026-11-${String(11 + (index % 20)).padStart(2, '0')}`)
    );

    expect(build(rows, { balance: 3 }).pop()?.balance).toBe(0);
  });
});

describe('cash timeline: transfers', () => {
  const moved = transfer(300, '2026-11-20', ACCOUNT_ID, OTHER_ACCOUNT_ID);

  it('leaves one account and enters the other', () => {
    expect(summarize(build([moved]))).toEqual(['2026-11-20 -300 -> 700']);
    expect(summarize(build([moved], { accountId: OTHER_ACCOUNT_ID }))).toEqual([
      '2026-11-20 300 -> 1300',
    ]);
  });

  it('is a row of its own even when it is made with a card', () => {
    const [entry] = build([{ ...moved, paymentMethod: visa }]);

    expect(entry.kind).toBe('transaction');
  });

  it('is ignored by an account it does not touch', () => {
    expect(build([moved], { accountId: new Types.ObjectId().toString() })).toEqual([]);
  });
});

describe('cash timeline: card bills', () => {
  const bought = (amount: number, isoDay: string, card = visa) =>
    expense(amount, isoDay, { paymentMethod: card });
  const repeating = (amount: number, isoDay: string) =>
    expense(amount, isoDay, { paymentMethod: visa, templateId: TEMPLATE, isVirtual: true });

  it('gathers a cycle into one bill on the billing day, split by where it came from', () => {
    const bill = onlyBill(
      build([bought(100, '2026-11-10'), bought(40, '2026-12-09'), repeating(60, '2026-11-25')])
    );

    expect(bill).toMatchObject({
      date: '2026-12-10',
      budgetMonth: '2026-11',
      amount: -200,
      balance: 800,
      card: { id: String(visa._id), name: 'Visa', lastFourDigits: null },
      purchases: { amount: -140, count: 2 },
      recurring: { amount: -60, count: 1 },
      unspentBudget: { amount: 0, categories: [] },
    });
  });

  it('keeps cards and cycles apart', () => {
    const max = creditCard(15);
    const entries = build([
      bought(10, '2026-11-12'),
      bought(20, '2026-11-12', max),
      bought(30, '2026-11-16', max),
    ]);

    expect(summarize(entries)).toEqual([
      '2026-11-15 -20 -> 980',
      '2026-12-10 -10 -> 970',
      '2026-12-15 -30 -> 940',
    ]);
  });

  it('lets a refund lower the bill', () => {
    const refund = income(30, '2026-11-20', { paymentMethod: visa });

    expect(onlyBill(build([bought(100, '2026-11-12'), refund]))).toMatchObject({
      amount: -70,
      purchases: { amount: -70, count: 2 },
    });
  });

  it('drops a bill that was refunded in full', () => {
    const refund = income(100, '2026-11-20', { paymentMethod: visa });

    expect(build([bought(100, '2026-11-12'), refund])).toEqual([]);
  });

  it('leaves out a bill that is charged after the last day', () => {
    expect(build([bought(100, '2026-12-20')], { lastDay: '2026-12-31' })).toEqual([]);
  });

  it('does not repeat a bill that was charged today', () => {
    expect(build([bought(100, '2026-11-02')])).toEqual([]);
  });
});

describe('cash timeline: what is left in the budgets', () => {
  it('joins the bill of the month it belongs to', () => {
    const bill = onlyBill(
      build([expense(100, '2026-11-12', { paymentMethod: visa })], {
        mainCard: visa,
        budgets: { '2026-11': 400 },
      })
    );

    expect(bill).toMatchObject({
      date: '2026-12-10',
      amount: -500,
      balance: 500,
      purchases: { amount: -100, count: 1 },
      unspentBudget: { amount: 400, categories: [{ categoryId: 'food', name: 'Food', amount: 400 }] },
    });
  });

  it('makes a bill of its own when nothing was bought yet', () => {
    const bill = onlyBill(build([], { mainCard: visa, budgets: { '2026-11': 400 } }));

    expect(bill).toMatchObject({ date: '2026-12-10', purchases: { count: 0 }, amount: -400 });
  });

  it('is spread over the bills of the following months', () => {
    const entries = build([], {
      mainCard: visa,
      lastDay: '2027-01-31',
      budgets: { '2026-10': 5, '2026-11': 400, '2026-12': 300, '2027-01': 200 },
    });

    expect(summarize(entries)).toEqual(['2026-12-10 -400 -> 600', '2027-01-10 -300 -> 300']);
  });

  it('still counts last month until its bill is charged', () => {
    const options = { mainCard: visa, lastDay: '2026-11-30', budgets: { '2026-10': 250 } };

    expect(summarize(build([], { ...options, now: new Date('2026-11-09T12:00:00Z') }))).toEqual([
      '2026-11-10 -250 -> 750',
    ]);
    expect(build([], { ...options, now: new Date('2026-11-10T00:00:01Z') })).toEqual([]);
  });

  it('leaves on the last day of the month for someone without a card', () => {
    const [entry, ...rest] = build([], { budgets: { '2026-10': 100, '2026-11': 400, '2026-12': 0 } });

    expect(rest).toEqual([]);
    expect(entry).toMatchObject({
      kind: 'unspentBudget',
      budgetMonth: '2026-11',
      date: '2026-11-30',
      amount: -400,
      balance: 600,
    });
  });

  it('follows a card billed on the 31st to the end of a short month', () => {
    const entries = build([], {
      mainCard: creditCard(31),
      lastDay: '2027-03-31',
      budgets: { '2027-01': 100, '2027-02': 100 },
    });

    expect(entries.map(({ date }) => date)).toEqual(['2027-02-28', '2027-03-31']);
  });
});

describe('cash timeline: bills waiting for approval', () => {
  const waiting = (amount: number, isoDay: string, overrides: Partial<ITransactionPopulated> = {}) =>
    expense(amount, isoDay, { isAwaitingApproval: true, templateId: TEMPLATE, ...overrides });

  it('lists an overdue one today, before everything else', () => {
    const entries = build([
      expense(500, '2026-11-11'),
      waiting(100, '2026-11-05'),
    ]) as TimelineTransaction[];

    expect(summarize(entries)).toEqual(['2026-11-10 -100 -> 900', '2026-11-11 -500 -> 400']);
    expect(entries.map(({ isOverdue }) => isOverdue)).toEqual([true, false]);
    expect(entries[0].transaction.date).toEqual(day('2026-11-05'));
  });

  it('keeps an overdue one apart from the bill of its card', () => {
    const entries = build([
      waiting(100, '2026-10-20', { paymentMethod: visa }),
      expense(40, '2026-11-12', { paymentMethod: visa }),
    ]);

    expect(entries.map(({ kind, date }) => `${kind} ${date}`)).toEqual([
      'transaction 2026-11-10',
      'cardBill 2026-12-10',
    ]);
  });

  it('counts one that is not due yet on its own day', () => {
    expect(summarize(build([waiting(100, '2026-11-20')]))).toEqual(['2026-11-20 -100 -> 900']);
  });

  it('leaves out one from before the balance was set', () => {
    expect(build([waiting(100, '2026-10-20')], { checkpointDate: day('2026-11-01') })).toEqual([]);
  });
});

describe('cash timeline: agreement with the calendar', () => {
  // A small repeatable generator, so a failure can be run again with the same rows.
  const createRandom = (seed: number) => () => {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;

    return seed / 2_147_483_648;
  };

  const buildHousehold = (seed: number) => {
    const random = createRandom(seed);
    const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
    const cards = [creditCard(1), creditCard(10), creditCard(28), creditCard(31)];

    return Array.from({ length: 60 }, (): ITransactionPopulated => {
      const isoDay = dayjs
        .utc('2026-10-01')
        .add(Math.floor(random() * 190), 'day')
        .format('YYYY-MM-DD');
      const amount = Math.round(random() * 90_000) / 100;
      const paymentMethod = random() < 0.6 ? pick(cards) : undefined;
      const kind = random();

      if (kind < 0.15) {
        return transfer(amount, isoDay, ...pick([
          [ACCOUNT_ID, OTHER_ACCOUNT_ID],
          [OTHER_ACCOUNT_ID, ACCOUNT_ID],
        ] as [string, string][]));
      }

      if (kind < 0.3) {
        return income(amount, isoDay, { paymentMethod });
      }

      return expense(amount, isoDay, {
        paymentMethod,
        isVirtual: random() < 0.3,
        isAwaitingApproval: random() < 0.15,
        templateId: random() < 0.4 ? TEMPLATE : undefined,
      });
    });
  };

  it('ends every day with the balance the calendar shows', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const rows = buildHousehold(seed);
      const now = dayjs.utc('2026-11-01').add(seed % 40, 'day').add(15, 'hour').toDate();
      const checkpointDate = day('2026-10-15');
      const lastDay = '2027-03-31';
      const days = Array.from({ length: 60 }, (_, index) => dayjs.utc(now).add(index, 'day'));
      const calendar = buildDailyBalances(rows, days, ACCOUNT_ID, {
        currentBalance: 500_000,
        now,
        checkpointDate,
      });
      const entries = build(rows, { balance: 5000, now, checkpointDate, lastDay });

      for (const [date, cents] of calendar) {
        const reached = entries.filter(entry => entry.date <= date).pop()?.balance ?? 5000;

        expect(Math.round(reached * 100), `household ${seed} on ${date}`).toBe(cents);
      }
    }
  });
});
