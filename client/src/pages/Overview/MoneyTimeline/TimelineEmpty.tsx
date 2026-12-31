import { TransactionFormValues } from '@lyra/shared';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import { Button } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { EmptyState } from '@oreydelman/myui/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import { useCategories } from '@/hooks/entities/useCategories';
import { resolvePresetCategory } from '@/utils/entities/category';

const TimelineEmpty = ({ accountId }: { accountId: string }) => {
  const { t } = useTranslation('overview');
  const { categories } = useCategories();
  const [newTransaction, setNewTransaction] = useState<Partial<TransactionFormValues>>();

  const startSalary = () =>
    setNewTransaction({
      type: 'Income',
      name: t('setup.recurringChips.salary'),
      recurrence: 'Monthly',
      category: resolvePresetCategory('salary', categories),
    });

  const startCharge = () =>
    setNewTransaction({ type: 'Expense', name: '', recurrence: 'Monthly' });

  return (
    <>
      <EmptyState
        variant="inline"
        icon={ShowChartIcon}
        title={t('timeline.empty.title')}
        description={t('timeline.empty.description')}
        sx={{ py: { xs: 3, md: 0 } }}
      >
        <Row flexWrap="wrap" justifyContent="center" gap={1}>
          <Button variant="contained" onClick={startSalary}>
            {t('timeline.empty.addSalary')}
          </Button>
          <Button onClick={startCharge}>{t('timeline.empty.addCharge')}</Button>
        </Row>
      </EmptyState>
      {newTransaction && (
        <CreateTransactionDialog
          isOpen
          closeDialog={() => setNewTransaction(undefined)}
          initialType={newTransaction.type}
          initialAccountId={accountId}
          initialValues={newTransaction}
        />
      )}
    </>
  );
};

export default TimelineEmpty;
