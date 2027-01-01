import { fromCents } from '@lyra/shared';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { ApiError } from '../../errors/ApiError';
import { IPaymentMethod } from '../../models/PaymentMethod';
import * as accountRepository from '../../repositories/accountRepository';
import * as budgetRepository from '../../repositories/budgetRepository';
import * as categoryRepository from '../../repositories/categoryRepository';
import * as paymentMethodRepository from '../../repositories/paymentMethodRepository';
import * as transactionRepository from '../../repositories/transactionRepository';
import { GetCashTimelineQuery } from '../../schemas/transactionSchemas';
import { CashTimeline, UnspentBudget } from '../../types/CashTimeline';
import { ITransactionPopulated } from '../../types/Transaction';
import { findScheduledTransactions } from '../balance/findScheduledTransactions';
import { toBudgetMonth } from '../balance/ledger';
import { computeAccountBalance } from '../balanceService';
import { buildCashTimeline } from './buildCashTimeline';
import { estimateUnspentBudget } from './estimateUnspentBudget';
import { withInstallments } from './transactionService';

dayjs.extend(utc);

// Someone whose last budgets are older than this has stopped using them.
const MAX_BUDGET_AGE_MONTHS = 3;

export const getCashTimeline = async (
  workspaceId: string,
  { accountId, months }: GetCashTimelineQuery
): Promise<CashTimeline> => {
  const [account, balance] = await Promise.all([
    accountRepository.findById(accountId, workspaceId),
    computeAccountBalance(workspaceId, accountId),
  ]);

  if (!account) {
    throw ApiError.notFound('Account not found');
  }

  const today = dayjs.utc(balance.now);
  // The bill of last month's purchases may still be ahead.
  const firstMonth = today.subtract(1, 'month').startOf('month');
  const lastMonth = today.startOf('month').add(months - 1, 'month');

  const transactions = await findScheduledTransactions(workspaceId, {
    // Spending from any account uses up a budget.
    accountId: account.isPrimary ? undefined : accountId,
    from: firstMonth.toDate(),
    // A row can belong to the month before its date, so the last budget needs one more month.
    to: lastMonth.add(1, 'month').endOf('month').toDate(),
  });

  const { unspentBudgets, mainCard } = account.isPrimary
    ? await loadUnspentBudgets(workspaceId, transactions, firstMonth, lastMonth)
    : { unspentBudgets: new Map<string, UnspentBudget>(), mainCard: undefined };

  return {
    today: today.format('YYYY-MM-DD'),
    currentBalance: fromCents(balance.finalBalance),
    entries: buildCashTimeline({
      transactions: await withInstallments(transactions, workspaceId),
      accountId,
      anchor: {
        currentBalance: balance.finalBalance,
        now: today.toDate(),
        checkpointDate: new Date(balance.checkpointDate),
      },
      lastDay: lastMonth.endOf('month').format('YYYY-MM-DD'),
      unspentBudgets,
      mainCard,
    }),
  };
};

const loadUnspentBudgets = async (
  workspaceId: string,
  transactions: ITransactionPopulated[],
  firstMonth: Dayjs,
  lastMonth: Dayjs
) => {
  const oldestMonth = firstMonth.subtract(MAX_BUDGET_AGE_MONTHS - 1, 'month');
  const [allBudgets, categories, mainCard] = await Promise.all([
    budgetRepository.findInYearRange(workspaceId, oldestMonth.year(), lastMonth.year()),
    categoryRepository.findByType(workspaceId, 'Expense'),
    findMainCard(workspaceId),
  ]);
  const budgets = allBudgets.filter(
    budget => toBudgetMonth(budget) >= oldestMonth.format('YYYY-MM')
  );
  const budgetMonths = Array.from({ length: lastMonth.diff(firstMonth, 'month') + 1 }, (_, index) =>
    firstMonth.add(index, 'month').format('YYYY-MM')
  );

  return {
    mainCard,
    unspentBudgets: new Map(
      budgetMonths.map(month => [
        month,
        estimateUnspentBudget(month, { transactions, budgets, categories }),
      ])
    ),
  };
};

// The card most of the remaining spending is expected to go through.
const findMainCard = async (workspaceId: string): Promise<IPaymentMethod | undefined> => {
  const [methods, usage] = await Promise.all([
    paymentMethodRepository.findMany(workspaceId),
    transactionRepository.countByPaymentMethod(workspaceId),
  ]);
  const timesUsed = ({ _id }: IPaymentMethod) => usage.get(String(_id)) ?? 0;
  const cards = methods.filter(
    ({ type, billingDay }) => type === 'Credit Card' && typeof billingDay === 'number'
  );
  const usedCards = cards
    .filter(card => timesUsed(card) > 0)
    .sort((a, b) => timesUsed(b) - timesUsed(a));

  return cards.find(({ isPrimary }) => isPrimary) ?? usedCards[0];
};
