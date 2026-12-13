import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import PageLayout from '@/components/shared/layout/page/PageLayout';
import { usePageHeader } from '@/components/shared/layout/PageHeaderContext';
import { useOpen } from '@/hooks/common/useOpen';
import PaymentMethodsDialogManager from '@/pages/PaymentMethods/PaymentMethodsDialogManager';
import PaymentMethodsPageContent from '@/pages/PaymentMethods/PaymentMethodsPageContent';
import { PaymentMethodDto } from '@/types/PaymentMethod';

const PaymentMethodsPage = () => {
  const { t } = useTranslation('paymentMethods');
  const [isCreateDialogOpen, openCreateDialog, closeCreateDialog] = useOpen();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodDto>();

  usePageHeader(t('pageTitle'));

  const closeEditDialog = () => setSelectedPaymentMethod(undefined);

  return (
    <PageLayout>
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
    </PageLayout>
  );
};

export default PaymentMethodsPage;
