import { CreateTransactionDTO } from '@lyra/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import api from '@/api/axios';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useSnackbar } from '@/providers/SnackbarProvider';
import type { GhostContributionDto } from '@/types/Goal';
import { TransactionMutationResult } from '@/types/Transaction';
import { pickMethodForSavings } from '@/utils/entities/paymentMethod';

interface PendingContribution {
  transactionId: string;
  goalName: string;
  amount: number;
}

const TX_RELATED_KEYS = [
  queryKeys.allTransactions(),
  ['transactionSummary'],
  queryKeys.quickChips(),
  queryKeys.categories(),
  queryKeys.accounts(),
  queryKeys.allGoals(),
  queryKeys.allGoalGhosts(),
];

export const useGhostQuickContribute = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation('goals');
  const { alertWarning } = useSnackbar();
  const { accounts, primaryAccount } = useAccounts();
  const { paymentMethods } = usePaymentMethods();
  const paymentMethod = pickMethodForSavings(paymentMethods);

  const [pending, setPending] = useState<PendingContribution | null>(null);
  const savingGoalIds = useRef(new Set<string>());
  const pendingRef = useRef<PendingContribution | null>(null);

  const createTransaction = useApiMutation<
    ApiResponse<TransactionMutationResult>,
    CreateTransactionDTO
  >({
    method: 'post',
    url: API_ROUTES.TRANSACTIONS,
    queryKeysToInvalidate: TX_RELATED_KEYS,
  });

  const updatePending = (next: PendingContribution | null) => {
    pendingRef.current = next;
    setPending(next);
  };

  const invalidateRelatedQueries = () =>
    Promise.all(TX_RELATED_KEYS.map(key => queryClient.invalidateQueries({ queryKey: key })));

  const contribute = async (ghost: GhostContributionDto) => {
    const isSaving = savingGoalIds.current.has(ghost.goalId);

    if (isSaving || ghost.satisfied || ghost.remainingAmount <= 0) {
      return;
    }

    const account = primaryAccount ?? accounts[0];

    if (!account?._id || !paymentMethod?._id) {
      alertWarning(t('ghosts.errors.missingAccount'));

      return;
    }

    const payload: CreateTransactionDTO = {
      type: 'Expense',
      amount: ghost.remainingAmount,
      categoryId: ghost.categoryId,
      accountId: account._id,
      paymentMethodId: paymentMethod._id,
      date: new Date().toISOString(),
      name: t('ghosts.txName', { name: ghost.goalName }),
    };

    savingGoalIds.current.add(ghost.goalId);

    try {
      const response = await createTransaction.mutateAsync(payload);
      const createdId = response.data.transaction._id;

      updatePending({
        transactionId: createdId,
        goalName: ghost.goalName,
        amount: ghost.remainingAmount,
      });
      // Until the row is gone, another press would save the same payment twice.
      await queryClient.invalidateQueries({ queryKey: queryKeys.allGoalGhosts() });
    } catch (err) {
      console.error('Failed to contribute', err);
    } finally {
      savingGoalIds.current.delete(ghost.goalId);
    }
  };

  const undo = async () => {
    const current = pendingRef.current;

    if (!current) {
      return;
    }

    updatePending(null);

    try {
      await api.delete(`${API_ROUTES.TRANSACTIONS}/${current.transactionId}`);
      await invalidateRelatedQueries();
    } catch (err) {
      console.error('Failed to undo contribution', err);
    }
  };

  const dismiss = () => updatePending(null);

  const defaultAccountId = (primaryAccount ?? accounts[0])?._id ?? '';
  const defaultPaymentMethodId = paymentMethod?._id ?? '';

  return {
    contribute,
    undo,
    dismiss,
    pending,
    defaultAccountId,
    defaultPaymentMethodId,
  };
};
