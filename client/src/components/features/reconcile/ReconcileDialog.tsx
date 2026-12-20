import { AppDialog } from '@oreydelman/myui/dialogs';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import ReconcileScreens from '@/components/features/reconcile/ReconcileScreens';
import { ReconcileForm, ReconcileScreen } from '@/components/features/reconcile/useReconcileFlow';
import { useOpen } from '@/hooks/common/useOpen';
import { AccountDto } from '@/types/Account';

interface ReconcileDialogProps {
  account: AccountDto;
  closeDialog: () => void;
}

const ReconcileDialog = ({ account, closeDialog }: ReconcileDialogProps) => {
  const { t } = useTranslation('reconcile');
  const [isWide, widen, narrow] = useOpen();
  const methods = useForm<ReconcileForm>({ defaultValues: { bankBalance: null, cardId: '' } });

  const fitScreen = (screen: ReconcileScreen) => (screen === 'categorize' ? widen() : narrow());

  return (
    <FormProvider {...methods}>
      <AppDialog
        isOpen
        closeDialog={closeDialog}
        title={t('title')}
        maxWidth={isWide ? 'lg' : 'sm'}
        sheetSx={{ height: '100%', maxHeight: '100%', borderRadius: 0 }}
      >
        <ReconcileScreens account={account} closeDialog={closeDialog} onScreenChange={fitScreen} />
      </AppDialog>
    </FormProvider>
  );
};

export default ReconcileDialog;
