import {
  fromCents,
  ReconcileApplyResult,
  ReconcileComparison,
  ReconcileExtraRow,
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
import {
  canUpdateLyra,
  explainedCentsOf,
  ExtraChoice,
  gapLevelOf,
  isSelectedByDefault,
  PairAnswer,
} from '@/components/features/reconcile/reconcileTotals';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { useStatementFiles } from '@/hooks/reconcile/useStatementFiles';
import { useSnackbar } from '@/providers/SnackbarProvider';

export type ReconcileScreen =
  'confirm' | 'matched' | 'upload' | 'results' | 'categorize' | 'added' | 'difference';

export interface ReconcileForm {
  bankBalance: number | null;
  cardId: string;
}

export type RowToAdd = ReconcileMissingRow & { categoryId?: string };

interface Outcome {
  added: number;
  changed: number;
  balance: number;
  // Lyra minus bank after the changes, so its sign says which side is higher.
  remaining: number;
}

const track = (step: ReconcileStep) =>
  void api.post(API_ROUTES.ANALYTICS_RECONCILE, { step }).catch(() => {});

const toggleIn = <T>(set: Set<T>, value: T) => {
  const next = new Set(set);

  if (!next.delete(value)) {
    next.add(value);
  }

  return next;
};

const withEntry = <K, V>(map: Map<K, V>, key: K, value: V) => new Map(map).set(key, value);

export const useReconcileFlow = (accountId: string) => {
  const { t } = useTranslation('reconcile');
  const { alertError } = useSnackbar();
  const queryClient = useQueryClient();
  const { getValues, setValue } = useFormContext<ReconcileForm>();
  const statementFiles = useStatementFiles(accountId);
  const [screen, setScreen] = useState<ReconcileScreen>('confirm');
  const [comparison, setComparison] = useState<ReconcileComparison>();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [answers, setAnswers] = useState<Map<string, PairAnswer>>(new Map());
  const [updatedPairIds, setUpdatedPairIds] = useState<Set<string>>(new Set());
  const [extraChoices, setExtraChoices] = useState<Map<string, ExtraChoice>>(new Map());
  const [outcome, setOutcome] = useState<Outcome>();

  useEffect(() => track('started'), []);

  const reportFailure = () => alertError(t('ui.actionError'));

  const bankCents = () => toCents(getValues('bankBalance') ?? 0);

  const refreshAccounts = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.accounts() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.reconcileStatus(accountId) });
  };

  const refreshTransactions = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.allTransactions() });
    void queryClient.invalidateQueries({ queryKey: ['transactionSummary'] });
    refreshAccounts();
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

  const compare = useMutation({
    mutationFn: async (cardId: string) => {
      const { data } = await api.post<ApiResponse<ReconcileComparison>>(
        API_ROUTES.RECONCILE_COMPARE(accountId),
        {
          rows: statementFiles.cardRows,
          bankRows: statementFiles.bankRows,
          ...(cardId && { cardId }),
        }
      );

      return data.data;
    },
    onSuccess: result => {
      setComparison(result);
      setValue('cardId', result.cardId ?? '');
      setSelectedIds(new Set(result.missing.filter(isSelectedByDefault).map(row => row.id)));
      setAnswers(new Map(result.dateShifted.map(pair => [pair.id, 'yes' as const])));
      setUpdatedPairIds(new Set());
      setExtraChoices(new Map());
      setScreen('results');
    },
    onError: reportFailure,
  });

  const finishWith = (result: ReconcileApplyResult) => {
    const remaining = toCents(result.balance) - bankCents();

    setOutcome({ ...result, remaining: fromCents(remaining) });

    if (gapLevelOf(remaining) === 'match') {
      verify.mutate();
      setScreen('added');
    } else {
      setScreen('difference');
    }

    track('finished');
  };

  const apply = useMutation({
    mutationFn: async (rows: RowToAdd[]) => {
      const { data } = await api.post<ApiResponse<ReconcileApplyResult>>(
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
          deletes: idsChosen('delete'),
          moves: idsChosen('move'),
          updates: updatedPairs().map(pair => ({
            id: pair.lyra[0].id,
            ...(pair.amountDiff !== 0 && { amount: Math.abs(pair.files[0].amount) }),
            ...(pair.dayDiff > 0 && { date: pair.files[0].date }),
          })),
        }
      );

      return data.data;
    },
    onSuccess: result => {
      if (result.added > 0) {
        track('rows_added');
      }

      refreshTransactions();
      finishWith(result);
    },
    onError: reportFailure,
  });

  const addBalancing = useMutation({
    mutationFn: (amount: number) =>
      api.post(API_ROUTES.RECONCILE_BALANCING(accountId), { amount, name: t('balancing.name') }),
    onSuccess: () => {
      track('balancing_added');
      refreshTransactions();
      setScreen('matched');
    },
    onError: reportFailure,
  });

  const rejectedPairs = () =>
    comparison
      ? [...comparison.dateShifted, ...comparison.suggestions].filter(
          pair => answers.get(pair.id) === 'no'
        )
      : [];

  // A pair the user rejected is no longer a match: its sides are a missing and an extra row.
  const missingRows = (): ReconcileMissingRow[] => [
    ...(comparison?.missing ?? []),
    ...rejectedPairs().flatMap(pair => pair.files),
  ];

  const extraRows = (): ReconcileExtraRow[] => [
    ...(comparison?.extra ?? []),
    ...rejectedPairs().flatMap(pair => pair.lyra),
  ];

  const updatedPairs = () =>
    comparison
      ? [...comparison.dateShifted, ...comparison.suggestions].filter(
          pair =>
            answers.get(pair.id) === 'yes' && updatedPairIds.has(pair.id) && canUpdateLyra(pair)
        )
      : [];

  const idsChosen = (choice: ExtraChoice) =>
    extraRows()
      .filter(row => extraChoices.get(row.id) === choice)
      .map(row => row.id);

  const selectedRows = missingRows().filter(row => selectedIds.has(row.id));
  const hasOtherChanges =
    idsChosen('delete').length + idsChosen('move').length + updatedPairs().length > 0;

  const submitBalance = (lyraBalance: number) => {
    const bankBalance = getValues('bankBalance');
    const isMatching =
      bankBalance === null || gapLevelOf(toCents(lyraBalance) - toCents(bankBalance)) === 'match';

    if (isMatching) {
      track('answered_yes');
      verify.mutate(undefined, { onSuccess: () => setScreen('matched') });
      track('finished');

      return;
    }

    track('answered_no');
    unverify.mutate();
    setScreen('upload');
  };

  const acceptDifference = () =>
    verify.mutate(undefined, {
      onSuccess: () => {
        // After applying changes the check was already counted as finished.
        if (screen === 'confirm') {
          track('finished');
        }

        setScreen('matched');
      },
    });

  const compareFiles = () => {
    if (statementFiles.cardRows.length) {
      track('files_uploaded');
    }

    if (statementFiles.bankRows.length) {
      track('bank_file_uploaded');
    }

    compare.mutate(getValues('cardId'));
  };

  const continueFromResults = () => {
    if (selectedRows.length) {
      setScreen('categorize');

      return;
    }

    if (hasOtherChanges) {
      apply.mutate([]);

      return;
    }

    finishWith({ added: 0, changed: 0, balance: comparison?.lyraBalance ?? 0 });
  };

  const uploadAnotherFile = () => {
    statementFiles.clearFiles();
    setScreen('upload');
  };

  return {
    screen,
    goTo: setScreen,
    statementFiles,
    comparison,
    missingRows: missingRows(),
    extraRows: extraRows(),
    selectedRows,
    selectedIds,
    hasOtherChanges,
    explainedCents: explainedCentsOf({
      selectedRows,
      extra: extraRows(),
      extraChoices,
      updatedPairs: updatedPairs(),
    }),
    toggleRow: (id: string) => setSelectedIds(current => toggleIn(current, id)),
    answers,
    answerPair: (id: string, answer: PairAnswer) =>
      setAnswers(current => withEntry(current, id, answer)),
    updatedPairIds,
    toggleUpdate: (id: string) => setUpdatedPairIds(current => toggleIn(current, id)),
    extraChoices,
    chooseExtra: (id: string, choice: ExtraChoice) =>
      setExtraChoices(current => withEntry(current, id, choice)),
    outcome,
    submitBalance,
    acceptDifference,
    compareFiles,
    changeCard: (cardId: string) => compare.mutate(cardId),
    continueFromResults,
    addRows: (rows: RowToAdd[]) => apply.mutate(rows),
    addBalancingEntry: (amount: number) => addBalancing.mutate(amount),
    uploadAnotherFile,
    isVerifying: verify.isPending,
    isComparing: compare.isPending,
    isAdding: apply.isPending,
    isBalancing: addBalancing.isPending,
  };
};

export type ReconcileFlow = ReturnType<typeof useReconcileFlow>;
