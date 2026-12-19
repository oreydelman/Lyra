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
  const { paymentMethods, isLoading, error, refetch } = usePaymentMethods();

  if (error) {
    return <EntityError entityName="paymentMethods" refetch={refetch} />;
  }

  if (isLoading) {
    return <PaymentMethodsSkeleton />;
  }

  return (
    <PaymentMethodsBoard
      paymentMethods={paymentMethods}
      editPaymentMethod={selectPaymentMethod}
      openCreateDialog={openCreateDialog}
    />
  );
};

export default PaymentMethodsPageContent;
