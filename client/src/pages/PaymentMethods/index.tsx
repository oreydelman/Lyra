import { usePageHeader, usePrimaryAction } from '@oreydelman/myui/shell';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import ManagementPage from '@/components/shared/management/ManagementPage';
import { useOpen } from '@/hooks/common/useOpen';
import PaymentMethodsDialogManager from '@/pages/PaymentMethods/PaymentMethodsDialogManager';
import PaymentMethodsPageContent from '@/pages/PaymentMethods/PaymentMethodsPageContent';
import { PaymentMethodDto } from '@/types/PaymentMethod';

const PaymentMethodsPage = () => {
  const { t } = useTranslation('paymentMethods');
  const [isCreateDialogOpen, openCreateDialog, closeCreateDialog] = useOpen();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodDto>();

  usePageHeader(t('pageTitle'));
  usePrimaryAction(openCreateDialog);

  const closeEditDialog = () => setSelectedPaymentMethod(undefined);

  return (
    <ManagementPage title={t('pageTitle')} subtitle={t('subtitle')}>
      <PaymentMethodsPageContent
        selectPaymentMethod={setSelectedPaymentMethod}
        openCreateDialog={openCreateDialog}
      />
      <PaymentMethodsDialogManager
        isCreateOpen={isCreateDialogOpen}
        selectedPaymentMethod={selectedPaymentMethod}
        onCloseCreate={closeCreateDialog}
        onCloseEdit={closeEditDialog}
      />
    </ManagementPage>
  );
};

export default PaymentMethodsPage;
