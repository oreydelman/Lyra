import {
  CreateRecurringTemplateDTO,
  CreateTransactionDTO,
  getLastInstallmentDay,
  MaterializeRecurringOccurrenceDTO,
  RecurringFrequency,
  SplitRecurringTemplateDTO,
  TransactionFormValues,
  UpdateTransactionDTO,
} from '@lyra/shared';
import dayjs from 'dayjs';

import {
  ExpandedTransactionDto,
  TransactionDto,
  TransactionTotalsDto,
} from '@/types/Transaction';

const buildTransactionPayload = (data: TransactionFormValues) => {
  const base = {
    amount: Number(data.amount),
    date: data.date ? new Date(data.date).toISOString() : undefined,
    type: data.type,
    belongToPreviousMonth: data.belongToPreviousMonth,
    paymentMethodId: data.paymentMethod,
    note: data.note || undefined,
  };

  if (data.type === 'Expense' || data.type === 'Income') {
    return { ...base, name: data.name, categoryId: data.category, accountId: data.account };
  }

  return { ...base, fromAccountId: data.fromAccount, toAccountId: data.toAccount };
};

export const mapToCreatePayload = (data: TransactionFormValues): CreateTransactionDTO =>
  buildTransactionPayload(data);

export const mapToUpdatePayload = (data: TransactionFormValues): UpdateTransactionDTO =>
  buildTransactionPayload(data);

export const mapToTemplateChangesPayload = (
  data: TransactionFormValues,
  fromDate: string,
  occurrenceMonth?: string
): SplitRecurringTemplateDTO => {
  const base = {
    fromDate,
    occurrenceDate: occurrenceMonth ? `${occurrenceMonth}-01` : undefined,
    amount: Number(data.amount),
    type: data.type,
    belongToPreviousMonth: data.belongToPreviousMonth,
    paymentMethodId: data.paymentMethod,
    note: data.note || undefined,
  };

  if (data.type === 'Expense' || data.type === 'Income') {
    return { ...base, name: data.name, categoryId: data.category, accountId: data.account };
  }

  return { ...base, fromAccountId: data.fromAccount, toAccountId: data.toAccount };
};

export const mapToMaterializePayload = (
  data: TransactionFormValues,
  occurrenceDate: string
): MaterializeRecurringOccurrenceDTO => {
  const base = {
    occurrenceDate,
    date: data.date ? new Date(data.date).toISOString() : undefined,
    amount: Number(data.amount),
    type: data.type,
    belongToPreviousMonth: data.belongToPreviousMonth,
    paymentMethodId: data.paymentMethod,
    note: data.note || undefined,
  };

  if (data.type === 'Expense' || data.type === 'Income') {
    return { ...base, name: data.name, categoryId: data.category, accountId: data.account };
  }

  return { ...base, fromAccountId: data.fromAccount, toAccountId: data.toAccount };
};

export const mapToRecurringTemplatePayload = (
  data: TransactionFormValues
): CreateRecurringTemplateDTO => {
  const base = {
    ...mapSeriesLength(data),
    dayOfMonth: dayjs(data.date).date(),
    startDate: data.date!,
    type: data.type,
    amount: Number(data.amount),
    belongToPreviousMonth: data.belongToPreviousMonth,
    paymentMethodId: data.paymentMethod,
    note: data.note || undefined,
  };

  if (data.type === 'Expense') {
    return {
      ...base,
      name: data.name,
      categoryId: data.category,
      accountId: data.account,
      ...(data.recurrence !== 'Installments' && mapFixedExpenseDetails(data)),
    };
  }

  if (data.type === 'Income') {
    return { ...base, name: data.name, categoryId: data.category, accountId: data.account };
  }

  return { ...base, fromAccountId: data.fromAccount, toAccountId: data.toAccount };
};

// The end date is repeated for installments because the app can reach users minutes before the new
// server does, and the old one would drop the count and charge forever.
const mapSeriesLength = ({
  recurrence,
  installmentCount,
  date,
  endDate,
}: TransactionFormValues): Pick<
  CreateRecurringTemplateDTO,
  'frequency' | 'installmentCount' | 'endDate'
> =>
  recurrence === 'Installments'
    ? {
        frequency: 'Monthly',
        installmentCount: installmentCount!,
        endDate: getLastInstallmentDay(date!, installmentCount!),
      }
    : { frequency: recurrence as RecurringFrequency, endDate: endDate || undefined };

const mapFixedExpenseDetails = ({ kind, providerId, cancelUrl, billType }: TransactionFormValues) => ({
  kind,
  providerId: kind === 'subscription' ? providerId : undefined,
  cancelUrl: kind === 'subscription' ? cancelUrl || undefined : undefined,
  billType: kind === 'bill' ? billType : undefined,
});

export const getTransactionDisplayDate = (tx: ExpandedTransactionDto) => tx.date ?? '';

export const isTransactionNeedsReview = (tx: TransactionDto): boolean =>
  (tx.source === 'google_pay' || tx.source === 'apple_pay') && !tx.reviewedAt;

export const getTransactionAmountColor = (tx: TransactionDto): 'error.main' | 'success.main' => {
  if (tx.type === 'Transfer') {
    return tx.account?._id === tx.fromAccount?._id ? 'error.main' : 'success.main';
  }

  return tx.type === 'Expense' ? 'error.main' : 'success.main';
};

export const sumLoadedTransactions = (transactions: TransactionDto[]): TransactionTotalsDto =>
  transactions.reduce(
    (totals, tx) => {
      if (tx.type === 'Income') {
        totals.income += tx.amount;
        totals.net += tx.amount;
      }

      if (tx.type === 'Expense') {
        totals.expenses += tx.amount;
        totals.net -= tx.amount;
      }

      return totals;
    },
    { income: 0, expenses: 0, net: 0 }
  );
