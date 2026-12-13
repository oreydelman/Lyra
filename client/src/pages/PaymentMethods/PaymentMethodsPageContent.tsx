import { Column } from '@oreydelman/myui/layout';
import { AddTile } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import EntityError from '@/components/entities/EntityError';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import PaymentMethodsBoard from '@/pages/PaymentMethods/components/PaymentMethodsBoard';
import PaymentMethodsSkeleton from '@/pages/PaymentMethods/components/PaymentMethodsSkeleton';
import { PaymentMethodDto } from '@/types/PaymentMethod';

interface PaymentMethodsPageContentProps {
  selectPaymentMethod: (paymentMethod: PaymentMethodDto) => void;
  openCreateDialog: () => void;
}

const PaymentMethodsPageContent = ({
  selectPaymentMethod,
  openCreateDialog,
}: PaymentMethodsPageContentProps) => {
  const { t } = useTranslation('paymentMethods');
  const { paymentMethods, isLoading, error, refetch } = usePaymentMethods();

  if (error) {
    return <EntityError entityName="paymentMethods" refetch={refetch} />;
  }

  if (isLoading) {
    return <PaymentMethodsSkeleton />;
  }

  return (
    <Column spacing={4}>
      <PaymentMethodsBoard
        paymentMethods={paymentMethods}
        editPaymentMethod={selectPaymentMethod}
        openCreateDialog={openCreateDialog}
      />
      {paymentMethods.length > 1 && (
        <AddTile variant="bar" label={t('actions.create')} onClick={openCreateDialog} />
      )}
    </Column>
  );
};

export default PaymentMethodsPageContent;
