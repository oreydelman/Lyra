import {
  fromCents,
  ReconcileAddResult,
  ReconcileComparison,
  ReconcileMissingRow,
  ReconcileStatus,
  ReconcileStep,
  toCents,
} from '@lyra/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import api from '@/api/axios';
import { isSelectedByDefault } from '@/components/features/reconcile/reconcileTotals';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { useStatementFiles } from '@/hooks/reconcile/useStatementFiles';
import { useSnackbar } from '@/providers/SnackbarProvider';

export type ReconcileScreen =
  | 'confirm'
  | 'matched'
  | 'bankBalance'
  | 'upload'
  | 'results'
  | 'categorize'
  | 'added'
  | 'difference';

export interface ReconcileForm {
  bankBalance: number | null;
  cardId: string;
}

export type RowToAdd = ReconcileMissingRow & { categoryId?: string };

interface Outcome {
  added: number;
  balance: number;
  remaining: number;
}

const track = (step: ReconcileStep) =>
  void api.post(API_ROUTES.ANALYTICS_RECONCILE, { step }).catch(() => {});

export const useReconcileFlow = (accountId: string) => {
  const { t } = useTranslation('reconcile');
  const { alertError } = useSnackbar();
  const queryClient = useQueryClient();
  const { getValues, setValue } = useFormContext<ReconcileForm>();
  const statementFiles = useStatementFiles(accountId);
  const [screen, setScreen] = useState<ReconcileScreen>('confirm');
  const [comparison, setComparison] = useState<ReconcileComparison>();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [outcome, setOutcome] = useState<Outcome>();

  useEffect(() => track('started'), []);

  const reportFailure = () => alertError(t('ui.actionError'));

  const refreshAccounts = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.accounts() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.reconcileStatus(accountId) });
  };

  const verify = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<ApiResponse<ReconcileStatus>>(
        API_ROUTES.RECONCILE_VERIFY(accountId)
      );

      return data.data;
    },
    onSuccess: refreshAccounts,
    onError: reportFailure,
  });

  // A mismatch cancels an earlier confirmation, so the card can't keep showing it as verified.
  const unverify = useMutation({
    mutationFn: () => api.delete(API_ROUTES.RECONCILE_VERIFY(accountId)),
    onSuccess: refreshAccounts,
    onError: reportFailure,
  });

  const showMatched = () =>
    verify.mutate(undefined, {
      onSuccess: () => {
        setScreen('matched');
        track('finished');
      },
    });

  const compare = useMutation({
    mutationFn: async (cardId: string) => {
      const { data } = await api.post<ApiResponse<ReconcileComparison>>(
        API_ROUTES.RECONCILE_COMPARE(accountId),
        { rows: statementFiles.rows, ...(cardId && { cardId }) }
      );

      return data.data;
    },
    onSuccess: result => {
      setComparison(result);
      setValue('cardId', result.cardId);
      setSelectedIds(new Set(result.missing.filter(isSelectedByDefault).map(row => row.id)));
      setScreen('results');
    },
    onError: reportFailure,
  });

  const add = useMutation({
    mutationFn: async (rows: RowToAdd[]) => {
      const { data } = await api.post<ApiResponse<ReconcileAddResult>>(
        API_ROUTES.RECONCILE_ROWS(accountId),
        {
          rows: rows.map(({ date, originalDate, name, amount, paymentMethodId, categoryId }) => ({
            date,
            originalDate,
            name,
            amount,
            paymentMethodId,
            categoryId,
          })),
        }
      );

      return data.data;
    },
    onSuccess: ({ added, balance }) => {
      const remaining = toCents(balance) - toCents(getValues('bankBalance') ?? 0);

      track('rows_added');
      void queryClient.invalidateQueries({ queryKey: queryKeys.allTransactions() });
      void queryClient.invalidateQueries({ queryKey: ['transactionSummary'] });
      refreshAccounts();
      setOutcome({ added, balance, remaining: fromCents(Math.abs(remaining)) });

      if (remaining === 0) {
        verify.mutate();
      }

      setScreen(remaining === 0 ? 'added' : 'difference');
      track('finished');
    },
    onError: reportFailure,
  });

  const confirmMatch = () => {
    setValue('bankBalance', null);
    track('answered_yes');
    showMatched();
  };

  const reportDifference = () => {
    track('answered_no');
    setScreen('bankBalance');
  };

  const submitBankBalance = (lyraBalance: number) => {
    if (toCents(getValues('bankBalance') ?? 0) === toCents(lyraBalance)) {
      showMatched();

      return;
    }

    unverify.mutate();
    setScreen('upload');
  };

  const acceptDifference = () =>
    verify.mutate(undefined, {
      onSuccess: () => {
        // After adding rows the check was already counted as finished.
        if (screen === 'bankBalance') {
          track('finished');
        }

        setScreen('matched');
      },
    });

  const compareFiles = () => {
    track('files_uploaded');
    compare.mutate(getValues('cardId'));
  };

  const toggleRow = (id: string) =>
    setSelectedIds(current => {
      const next = new Set(current);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    });

  const uploadAnotherFile = () => {
    statementFiles.clearFiles();
    setScreen('upload');
  };

  return {
    screen,
    goTo: setScreen,
    statementFiles,
    comparison,
    selectedRows: comparison?.missing.filter(row => selectedIds.has(row.id)) ?? [],
    selectedIds,
    toggleRow,
    outcome,
    confirmMatch,
    reportDifference,
    submitBankBalance,
    acceptDifference,
    compareFiles,
    changeCard: (cardId: string) => compare.mutate(cardId),
    addRows: (rows: RowToAdd[]) => add.mutate(rows),
    uploadAnotherFile,
    isVerifying: verify.isPending,
    isComparing: compare.isPending,
    isAdding: add.isPending,
  };
};

export type ReconcileFlow = ReturnType<typeof useReconcileFlow>;
