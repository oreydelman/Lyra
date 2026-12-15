import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import { WizardRow } from '@/pages/Import/types/importWizard';

const fetchDuplicateRowIndices = async (accountId: string, rows: WizardRow[]) => {
  const { data: res } = await api.post<{
    success: boolean;
    data: { duplicateRowIndices: number[] };
  }>(API_ROUTES.IMPORT_CHECK_DUPLICATES, {
    accountId,
    rows: rows.map(({ date, amount }) => ({ date, amount })),
  });

  return res.data.duplicateRowIndices ?? [];
};

// Holds the wizard on this step until the rows were checked once for the chosen account.
export const useDuplicateCheck = (getAccountId: () => string) => {
  const { t } = useTranslation('transactions');
  const {
    settings,
    rows,
    goToNextStep,
    registerNextIntercept,
    setNextLabelOverride,
    setDuplicateRowIndices,
    setIsReviewingDuplicates,
  } = useImportWizard();
  const isCheckedRef = useRef(false);
  const isCheckingRef = useRef(false);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const goToNextStepRef = useRef(goToNextStep);
  goToNextStepRef.current = goToNextStep;

  useEffect(() => {
    isCheckedRef.current = false;
  }, [settings.accountId]);

  useEffect(() => {
    const finishCheck = (duplicateRowIndices: number[]) => {
      isCheckedRef.current = true;
      setNextLabelOverride(null);

      if (duplicateRowIndices.length > 0) {
        setDuplicateRowIndices(duplicateRowIndices);
        setIsReviewingDuplicates(true);
      } else {
        goToNextStepRef.current();
      }
    };

    const runDuplicateCheck = async () => {
      isCheckingRef.current = true;
      setNextLabelOverride(t('importWizard.settings.checkingDuplicates'));

      // A failed check must not block the import.
      const duplicates = await fetchDuplicateRowIndices(getAccountId(), rowsRef.current).catch(
        () => []
      );

      finishCheck(duplicates);
      isCheckingRef.current = false;
    };

    registerNextIntercept(() => {
      if (isCheckedRef.current) {
        return false;
      }

      if (!isCheckingRef.current) {
        void runDuplicateCheck();
      }

      return true;
    });

    return () => {
      registerNextIntercept(null);
      setNextLabelOverride(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
