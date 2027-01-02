import { PageLayout } from '@oreydelman/myui/layout';
import { usePageHeader, usePrimaryAction } from '@oreydelman/myui/shell';
import dayjs, { Dayjs } from 'dayjs';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import UndoToast from '@/components/shared/feedback/RingToast/UndoToast';
import { useNavBarMonth } from '@/hooks/common/useNavBarMonth';
import { useOpen } from '@/hooks/common/useOpen';
import BudgetsPageContent from '@/pages/Budgets/BudgetsPageContent';
import CreateBudgetDialog from '@/pages/Budgets/components/dialogs/CreateBudgetDialog';
import { useRemovableBudgets } from '@/pages/Budgets/useRemovableBudgets';

const Budgets = () => {
  const { t } = useTranslation('budgets');
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs().startOf('month'));
  const [isCreateDialogOpen, openCreateDialog, closeCreateDialog] = useOpen();
  const { removed, removeBudget, restoreBudget, forgetRemoved } = useRemovableBudgets();
  const year = selectedDate.year();
  const month = selectedDate.month();

  const changeDate = useCallback((date: Dayjs) => {
    if (date) {
      setSelectedDate(date.startOf('month'));
    }
  }, []);

  usePageHeader(t('pageTitle'));
  useNavBarMonth(selectedDate, changeDate);
  usePrimaryAction(openCreateDialog);

  return (
    <PageLayout>
      <BudgetsPageContent
        year={year}
        month={month}
        openCreateDialog={openCreateDialog}
        removeBudget={removeBudget}
      />
      {isCreateDialogOpen && (
        <CreateBudgetDialog isOpen closeDialog={closeCreateDialog} year={year} month={month} />
      )}
      <UndoToast
        isOpen={!!removed}
        actionKey={removed?.budget._id}
        title={removed ? t('messages.budgetOfDeleted', { name: removed.name }) : ''}
        onUndo={restoreBudget}
        onExpire={forgetRemoved}
      />
    </PageLayout>
  );
};

export default Budgets;
