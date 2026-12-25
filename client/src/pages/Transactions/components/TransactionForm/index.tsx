import { TransactionFormValues } from '@lyra/shared';
import { Grid } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { ReactNode, Ref, useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import QuickChipsRow from '@/components/features/transactions/QuickChipsRow';
import DayDateSelector from '@/components/shared/ui/DayDateSelector';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { AttachmentsController } from '@/pages/Transactions/components/Attachments/attachmentItems';
import AccountSection from '@/pages/Transactions/components/TransactionForm/AccountSection';
import AmountField from '@/pages/Transactions/components/TransactionForm/AmountField';
import BillingCycleHint from '@/pages/Transactions/components/TransactionForm/BillingCycleHint';
import ClassificationSection from '@/pages/Transactions/components/TransactionForm/ClassificationSection';
import MoreOptionsSection from '@/pages/Transactions/components/TransactionForm/MoreOptionsSection';
import PaymentSection from '@/pages/Transactions/components/TransactionForm/PaymentSection';
import PreviousMonthField from '@/pages/Transactions/components/TransactionForm/PreviousMonthField';
import { isFixedRecurrence } from '@/pages/Transactions/components/TransactionForm/recurrence';
import RepeatSection from '@/pages/Transactions/components/TransactionForm/RepeatSection';
import TransactionBaseDetails from '@/pages/Transactions/components/TransactionForm/TransactionBaseDetails';
import TransactionTypeSelector from '@/pages/Transactions/components/TransactionForm/TransactionTypeSelector';
import { useCategoryPerType } from '@/pages/Transactions/components/TransactionForm/useCategoryPerType';

interface TransactionFormProps {
  disableTypeSelector?: boolean;
  hideRepeat?: boolean;
  seriesEnd?: ReactNode;
  showQuickChips?: boolean;
  attachments?: AttachmentsController;
  attachmentsTransactionId?: string;
  filesBelongTo?: 'thisPayment';
  amountInputRef?: Ref<HTMLInputElement>;
  // Goes up each time the open form is cleared for another transaction.
  entryNumber?: number;
}

const TransactionForm = ({
  disableTypeSelector = false,
  hideRepeat = false,
  seriesEnd,
  showQuickChips = false,
  attachments,
  attachmentsTransactionId,
  filesBelongTo,
  amountInputRef,
  entryNumber = 0,
}: TransactionFormProps) => {
  const { t } = useTranslation('transactions');
  const { control, setValue } = useFormContext<TransactionFormValues>();
  const { accounts } = useAccounts();
  const [type, date, recurrence, account] = useWatch({
    control,
    name: ['type', 'date', 'recurrence', 'account'],
  });
  useCategoryPerType(entryNumber);

  const isTransfer = type === 'Transfer';
  const onlyAccountId = accounts.length === 1 ? accounts[0]._id : undefined;
  const isAccountHidden = !!onlyAccountId && (!account || account === onlyAccountId);
  const selectedDate = date && dayjs(date).isValid() ? dayjs(date) : dayjs();

  // Accounts can finish loading after the form opened, and nobody can fill in a hidden field.
  useEffect(() => {
    if (onlyAccountId && !account) {
      setValue('account', onlyAccountId);
    }
  }, [onlyAccountId, account]);

  const changeDate = (newDate: dayjs.Dayjs) =>
    setValue('date', newDate.format('YYYY-MM-DD'), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });

  const getDateLabel = () => {
    if (recurrence === 'Installments') {
      return t('installments.firstPayment');
    }

    return isFixedRecurrence(recurrence) ? t('fixed.starts') : undefined;
  };

  return (
    <Column spacing={2}>
      <TransactionTypeSelector disabled={disableTypeSelector} />
      <AmountField inputRef={amountInputRef} />
      {showQuickChips && (
        <Row justifyContent="center">
          <QuickChipsRow />
        </Row>
      )}
      <Row justifyContent="center">
        <DayDateSelector value={selectedDate} onChange={changeDate} label={getDateLabel()} />
      </Row>
      <BillingCycleHint />
      <Grid container spacing={1.5}>
        {isTransfer ? (
          <>
            <AccountSection />
            <PaymentSection smSize={12} />
          </>
        ) : (
          <>
            <TransactionBaseDetails />
            <ClassificationSection />
            {!isAccountHidden && <AccountSection xsSize={6} />}
            <PaymentSection
              xsSize={isAccountHidden ? 12 : 6}
              smSize={isAccountHidden ? 12 : 6}
            />
          </>
        )}
      </Grid>
      {type === 'Income' && <PreviousMonthField />}
      {!hideRepeat && <RepeatSection />}
      {seriesEnd}
      <MoreOptionsSection
        attachments={attachments}
        attachmentsTransactionId={attachmentsTransactionId}
        filesBelongTo={filesBelongTo}
        entryNumber={entryNumber}
      />
    </Column>
  );
};

export default TransactionForm;
