import { TransactionFormValues } from '@lyra/shared';
import { useQueryClient } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { fetchApi } from '@/hooks/common/useFetch';
import { getBudgetsRequest } from '@/hooks/entities/useBudgets';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import { buildTransactionsUrl, TransactionsPageResponse } from '@/hooks/entities/useTransactions';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { BudgetDto } from '@/types/Budget';
import { describeBudgetAfterExpense, listCategoriesInBudget } from '@/utils/entities/budgetAfterExpense';
import { isBeforeBillingDay } from '@/utils/entities/cardCycle';

const BUDGETS_FRESH_MS = 60_000;
// Past this the plain message is better than a late one.
const MAX_WAIT_MS = 2000;

const resolveAfter = (ms: number) => new Promise<null>(resolve => setTimeout(() => resolve(null), ms));

export const useSavedMessage = () => {
  const { t, i18n } = useTranslation('transactions');
  const { alertSuccess, alertBudget } = useSnackbar();
  const { paymentMethods } = usePaymentMethods();
  const { categories } = useCategories();
  const getCategoryName = useCategoryName();
  const queryClient = useQueryClient();
  const latestSave = useRef(0);

  const nameMonth = (month: Dayjs) => month.locale(i18n.language).format('MMMM');

  // A card expense before the billing day is charged with, and counted in, the month before.
  const findChargeMonth = ({ paymentMethod, date }: TransactionFormValues) => {
    const expenseDate = date && dayjs(date).isValid() ? dayjs(date) : dayjs();
    const method = paymentMethods.find(({ _id }) => _id === paymentMethod);
    const billingDay = method?.type === 'Credit Card' ? method.billingDay : undefined;
    const isPreviousMonth = !!billingDay && isBeforeBillingDay(expenseDate, billingDay);

    return {
      month: isPreviousMonth ? expenseDate.subtract(1, 'month') : expenseDate,
      isPreviousMonth,
    };
  };

  const loadBudgets = (month: Dayjs) => {
    const { url, queryKey } = getBudgetsRequest(month.year(), month.month());

    return queryClient
      .fetchQuery({
        queryKey,
        queryFn: () => fetchApi<BudgetDto[]>(url),
        staleTime: BUDGETS_FRESH_MS,
      })
      .then(({ data }) => data);
  };

  const findBudgetAfter = async (
    { category: categoryId, amount }: TransactionFormValues,
    month: Dayjs,
    budgetsLoading: Promise<BudgetDto[]>
  ) => {
    if (!categoryId) {
      return null;
    }

    const categoryIds = listCategoriesInBudget(categories, categoryId);
    const budgets = await budgetsLoading;

    if (!budgets.some(budget => categoryIds.includes(budget.categoryId))) {
      return null;
    }

    const { data } = await fetchApi<TransactionsPageResponse>(
      buildTransactionsUrl({ year: month.year(), month: month.month(), categoryIds }, 1)
    );

    return describeBudgetAfterExpense({
      categoryId,
      amount: Number(amount),
      categories,
      budgets,
      transactions: data.data,
      getName: getCategoryName,
      monthName: month.isSame(dayjs(), 'month') ? undefined : nameMonth(month),
    });
  };

  // Called before the save, so the budgets load beside it instead of after it.
  return (values: TransactionFormValues) => {
    const { month, isPreviousMonth } = findChargeMonth(values);
    const isExpense = values.type === 'Expense';
    const budgetsLoading = isExpense ? loadBudgets(month) : Promise.resolve([]);
    // Failing here only means a message without the budget.
    budgetsLoading.catch(() => {});

    const alertSaved = () =>
      alertSuccess(
        isPreviousMonth
          ? t('messages.createSuccessBillingCycle', { month: nameMonth(month) })
          : t('messages.createSuccess')
      );

    return async () => {
      latestSave.current += 1;
      const save = latestSave.current;
      const budget = isExpense
        ? await Promise.race([
            findBudgetAfter(values, month, budgetsLoading).catch(() => null),
            resolveAfter(MAX_WAIT_MS),
          ])
        : null;

      // Another expense was saved meanwhile, and its message is the one to show.
      if (save !== latestSave.current) {
        return;
      }

      if (budget) {
        alertBudget(budget);
      } else {
        alertSaved();
      }
    };
  };
};
