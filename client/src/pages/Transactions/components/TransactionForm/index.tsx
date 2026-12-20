import { TransactionFormValues } from '@lyra/shared';
import { Divider, Grid, InputAdornment } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column, Row, ScrollableColumn } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import QuickChipsRow from '@/components/features/transactions/QuickChipsRow';
import DayDateSelector from '@/components/shared/ui/DayDateSelector';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { AttachmentsController } from '@/pages/Transactions/components/Attachments/attachmentItems';
import AttachmentsSection from '@/pages/Transactions/components/Attachments/AttachmentsSection';
import AccountSection from '@/pages/Transactions/components/TransactionForm/AccountSection';
import AddNoteSection from '@/pages/Transactions/components/TransactionForm/AddNoteSection';
import BillingCycleHint from '@/pages/Transactions/components/TransactionForm/BillingCycleHint';
import ClassificationSection from '@/pages/Transactions/components/TransactionForm/ClassificationSection';
import EstimatedAmountHint from '@/pages/Transactions/components/TransactionForm/EstimatedAmountHint';
import FixedExpenseSection from '@/pages/Transactions/components/TransactionForm/FixedExpenseSection';
import FrequencyToggle from '@/pages/Transactions/components/TransactionForm/FrequencyToggle';
import NoteAndFileSection from '@/pages/Transactions/components/TransactionForm/NoteAndFileSection';
import PaymentSection from '@/pages/Transactions/components/TransactionForm/PaymentSection';
import PreviousMonthCheckboxRow from '@/pages/Transactions/components/TransactionForm/PreviousMonthCheckboxRow';
import PreviousMonthCollapse from '@/pages/Transactions/components/TransactionForm/PreviousMonthCollapse';
import RecurringDatePills from '@/pages/Transactions/components/TransactionForm/RecurringDatePills';
import TransactionBaseDetails from '@/pages/Transactions/components/TransactionForm/TransactionBaseDetails';
import TransactionTypeSelector from '@/pages/Transactions/components/TransactionForm/TransactionTypeSelector';
import { useCategoryPerType } from '@/pages/Transactions/components/TransactionForm/useCategoryPerType';

const amountInputSx = {
  '& .MuiFilledInput-root': { height: '72px' },
  '& .MuiFilledInput-input': {
    py: 1,
    textAlign: 'center',
    fontWeight: 700,
    fontSize: '2.5rem',
    lineHeight: 1.2,
  },
  '& .MuiInputAdornment-root': {
    color: 'text.secondary',
  },
};

const blockNegativeAmountKeys = (event: React.KeyboardEvent<HTMLInputElement>) => {
  if (event.key === '-' || event.key === '+' || event.key === 'e' || event.key === 'E') {
    event.preventDefault();
  }
};

const mobileAmountSx = {
  '& .MuiFilledInput-root': {
    backgroundColor: 'transparent',
    '&:hover': { backgroundColor: 'transparent' },
    '&.Mui-focused': { backgroundColor: 'transparent' },
    '&::before': { borderBottom: 'none' },
    '&::after': { borderBottom: 'none' },
  },
  '& .MuiFilledInput-input': {
    textAlign: 'center',
    fontWeight: 700,
    fontSize: '2.5rem',
    lineHeight: 1.2,
    py: 1,
  },
};

const TransactionForm = ({
  disableTypeSelector = false,
  hideRecurrence = false,
  showQuickChips = false,
  attachments,
  attachmentsTransactionId,
}: {
  disableTypeSelector?: boolean;
  hideRecurrence?: boolean;
  showQuickChips?: boolean;
  attachments?: AttachmentsController;
  attachmentsTransactionId?: string;
}) => {
  const { t } = useTranslation('transactions');
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<TransactionFormValues>();
  const recurrence = useWatch({ control, name: 'recurrence' });
  const transactionType = useWatch({ control, name: 'type' });
  const date = useWatch({ control, name: 'date' });
  const isSmallScreen = useIsSmallScreen();
  useCategoryPerType();
  const [activeChipId, setActiveChipId] = useState<string | null>(null);

  const isRecurring = !hideRecurrence && recurrence !== 'None';
  const showAttachments = !!attachments && !isRecurring;
  const attachmentsSection = showAttachments ? (
    <AttachmentsSection controller={attachments} transactionId={attachmentsTransactionId} />
  ) : null;
  const isTransfer = transactionType === 'Transfer';

  const selectedDate = date && dayjs(date).isValid() ? dayjs(date) : dayjs();

  const handleDateChange = (newDate: dayjs.Dayjs) =>
    setValue('date', newDate.format('YYYY-MM-DD'), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });

  const amountField = (
    <TextInput
      name="amount"
      label={t('fields.amount')}
      type="number"
      placeholder={'0'}
      onKeyDown={blockNegativeAmountKeys}
      slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">₪</InputAdornment>,
        },
        htmlInput: {
          dir: 'ltr',
          min: 0,
          inputMode: 'decimal',
        },
      }}
      sx={amountInputSx}
    />
  );

  if (isSmallScreen) {
    return (
      <Column spacing={2} height="auto">
        <TransactionTypeSelector disabled={disableTypeSelector} />
        {showQuickChips && (
          <Row justifyContent="center">
            <QuickChipsRow activeChipId={activeChipId} setActiveChipId={setActiveChipId} />
          </Row>
        )}
        <TextInput
          name="amount"
          type="number"
          placeholder="0"
          hiddenLabel
          onKeyDown={blockNegativeAmountKeys}
          slotProps={{
            input: {
              startAdornment: <InputAdornment position="start">₪</InputAdornment>,
            },
            htmlInput: { dir: 'ltr', min: 0, inputMode: 'decimal' },
          }}
          sx={mobileAmountSx}
        />
        <EstimatedAmountHint />
        {!isRecurring && (
          <Row justifyContent="center">
            <DayDateSelector value={selectedDate} onChange={handleDateChange} />
          </Row>
        )}
        {isRecurring && <RecurringDatePills />}
        <BillingCycleHint />
        <Grid container spacing={1.5}>
          {!isTransfer && (
            <>
              <TransactionBaseDetails />
              <ClassificationSection />
              <Grid size={{ xs: 12 }}>
                <Grid container spacing={1}>
                  <AccountSection xsSize={6} />
                  <PaymentSection xsSize={6} />
                </Grid>
              </Grid>
            </>
          )}
          {isTransfer && (
            <>
              <AccountSection />
              <PaymentSection />
            </>
          )}
        </Grid>
        <PreviousMonthCollapse />
        {!hideRecurrence && <FrequencyToggle />}
        {!hideRecurrence && <FixedExpenseSection />}
        {showAttachments ? (
          <NoteAndFileSection
            attachments={attachments}
            attachmentsTransactionId={attachmentsTransactionId}
          />
        ) : (
          <AddNoteSection />
        )}
      </Column>
    );
  }

  return (
    <Column spacing={2} sx={{ flex: '1 1 auto', minHeight: 0 }}>
      <Row justifyContent={'center'}>
        {!isRecurring && <DayDateSelector value={selectedDate} onChange={handleDateChange} />}
      </Row>
      {isRecurring && <RecurringDatePills />}
      <BillingCycleHint />
      <TransactionTypeSelector disabled={disableTypeSelector} />
      {showQuickChips && (
        <QuickChipsRow activeChipId={activeChipId} setActiveChipId={setActiveChipId} />
      )}
      {amountField}
      <EstimatedAmountHint />
      <ScrollableColumn spacing={2} sx={{ flex: '1 1 auto', minHeight: 0, pt: 1 }}>
        <Grid container spacing={2}>
          {!isTransfer && (
            <>
              <TransactionBaseDetails />
              <ClassificationSection />
              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 0.5 }} />
              </Grid>
              <AccountSection smSize={6} />
              <PaymentSection smSize={6} />
            </>
          )}
          {isTransfer && (
            <>
              <AccountSection />
              <PaymentSection smSize={12} />
            </>
          )}
        </Grid>
        <PreviousMonthCheckboxRow />
        {!hideRecurrence && <FrequencyToggle />}
        {!hideRecurrence && <FixedExpenseSection />}
        <TextInput
          name="note"
          label={t('fields.note')}
          placeholder={t('fields.notePlaceholder')}
          maxLength={200}
        />
        {attachmentsSection}
      </ScrollableColumn>
    </Column>
  );
};

export default TransactionForm;
