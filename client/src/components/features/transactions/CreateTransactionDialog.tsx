import { zodResolver } from '@hookform/resolvers/zod';
import { TransactionFormSchema, TransactionFormValues } from '@lyra/shared';
import { DialogContent } from '@mui/material';
import { AppDialog, type BaseDialogProps } from '@oreydelman/myui/dialogs';
import { CSSProperties, FormEvent, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useBackgroundSave } from '@/components/features/transactions/backgroundSaveContext';
import CreateTransactionActions from '@/components/features/transactions/CreateTransactionActions';
import { useCreateTransaction } from '@/components/features/transactions/useCreateTransaction';
import { useFirstTransactionStartedTracking } from '@/hooks/analytics/useFirstTransactionStartedTracking';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import { useAttachmentItems } from '@/pages/Transactions/components/Attachments/useAttachmentItems';
import TransactionForm from '@/pages/Transactions/components/TransactionForm';

interface CreateTransactionDialogProps extends BaseDialogProps {
  initialType?: TransactionFormValues['type'];
  initialAccountId?: string;
  initialValues?: Partial<TransactionFormValues>;
}

// The form fills the dialog, so its fields scroll while the actions stay in place.
const FORM_STYLE: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 auto',
  minHeight: 0,
};

const getDefaultValues = (
  initialType: TransactionFormValues['type'],
  accountId?: string,
  paymentMethodId?: string,
  initialValues?: Partial<TransactionFormValues>
): Partial<TransactionFormValues> => {
  const todayLocal = new Date();
  todayLocal.setMinutes(todayLocal.getMinutes() - todayLocal.getTimezoneOffset());

  return {
    date: todayLocal.toISOString().split('T')[0],
    recurrence: 'None',
    type: initialType,
    category: '',
    account: accountId || '',
    paymentMethod: paymentMethodId || '',
    ...initialValues,
  };
};

const getNextDefaultValues = (
  saved: TransactionFormValues,
  recurrence: TransactionFormValues['recurrence']
): Partial<TransactionFormValues> => ({
  type: saved.type,
  date: saved.date,
  account: saved.account,
  fromAccount: saved.fromAccount,
  toAccount: saved.toAccount,
  paymentMethod: saved.paymentMethod,
  recurrence,
  name: '',
  category: '',
});

// Not MyUI's FormDialog: that one has a single submit button and always closes after it.
const CreateTransactionDialog = ({
  isOpen,
  closeDialog,
  initialType = 'Expense',
  initialAccountId,
  initialValues,
}: CreateTransactionDialogProps) => {
  const { t } = useTranslation('transactions');
  const { primaryAccount } = useAccounts();
  const { primaryPaymentMethod } = usePaymentMethods();
  const isSmallScreen = useIsSmallScreen();
  const attachments = useAttachmentItems({});
  const saveTransaction = useCreateTransaction(attachments);
  const saveInBackground = useBackgroundSave();
  const [isSaving, setIsSaving] = useState(false);
  const [entryNumber, setEntryNumber] = useState(0);
  // A second tap can arrive before the disabled buttons are drawn.
  const isSavingNow = useRef(false);
  const amountInput = useRef<HTMLInputElement>(null);

  useFirstTransactionStartedTracking('transaction_form', isOpen);

  const methods = useForm<TransactionFormValues>({
    resolver: zodResolver(TransactionFormSchema),
    defaultValues: getDefaultValues(
      initialValues?.type ?? initialType,
      initialAccountId ?? primaryAccount?._id,
      primaryPaymentMethod?._id,
      initialValues
    ),
    mode: 'all',
  });

  const saveOnce = async (data: TransactionFormValues, continueAfterSave: () => void) => {
    if (isSavingNow.current) {
      return;
    }

    isSavingNow.current = true;
    setIsSaving(true);

    const isSaved = await saveTransaction(data);

    isSavingNow.current = false;
    setIsSaving(false);

    if (isSaved) {
      continueAfterSave();
    }
  };

  const startNextTransaction = (saved: TransactionFormValues) => {
    // The amount field shows what was typed until it loses focus, even after the form is cleared.
    amountInput.current?.blur();
    methods.reset(getNextDefaultValues(saved, initialValues?.recurrence ?? 'None'));
    attachments.clear();
    setEntryNumber(current => current + 1);
    amountInput.current?.focus();
  };

  const saveAndClose = (data: TransactionFormValues) => {
    const canCloseFirst = data.recurrence === 'None' && attachments.items.length === 0;

    if (!saveInBackground || !canCloseFirst) {
      return saveOnce(data, closeDialog);
    }

    if (!isSavingNow.current) {
      isSavingNow.current = true;
      closeDialog();
      void saveInBackground(data);
    }
  };

  const createAndClose = (event: FormEvent) => {
    // The dialog can be opened from inside another form, which must not be submitted too.
    event.stopPropagation();
    void methods.handleSubmit(saveAndClose)(event);
  };

  const createAndAddAnother = () => {
    // A phone opens its keyboard only for a focus that happens during the tap itself.
    amountInput.current?.focus();
    void methods.handleSubmit(data => saveOnce(data, () => startNextTransaction(data)))();
  };

  return (
    <FormProvider {...methods}>
      <AppDialog
        isOpen={isOpen}
        closeDialog={isSaving ? () => {} : closeDialog}
        title={t('actions.create')}
        maxWidth={isSmallScreen ? 'xs' : 'sm'}
      >
        <form noValidate style={FORM_STYLE} onSubmit={createAndClose}>
          <DialogContent sx={{ pt: 1 }}>
            <TransactionForm
              showQuickChips
              attachments={attachments}
              amountInputRef={amountInput}
              entryNumber={entryNumber}
            />
          </DialogContent>
          <CreateTransactionActions
            isSaving={isSaving}
            isDisabled={attachments.isBusy}
            onCancel={closeDialog}
            onAddAnother={createAndAddAnother}
          />
        </form>
      </AppDialog>
    </FormProvider>
  );
};

export default CreateTransactionDialog;
