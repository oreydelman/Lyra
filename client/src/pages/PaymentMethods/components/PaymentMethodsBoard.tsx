import CreditCardIcon from '@mui/icons-material/CreditCard';
import { Box } from '@mui/material';

import AddPaymentMethodInvitation from '@/pages/PaymentMethods/components/AddPaymentMethodInvitation';
import PaymentMethodGroup from '@/pages/PaymentMethods/components/PaymentMethodGroup';
import { getBoardStyle } from '@/pages/PaymentMethods/components/styles';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import { groupPaymentMethods } from '@/utils/entities/paymentMethod';

interface PaymentMethodsBoardProps {
  paymentMethods: PaymentMethodDto[];
  editPaymentMethod: (paymentMethod: PaymentMethodDto) => void;
  openCreateDialog: () => void;
}

const PaymentMethodsBoard = ({
  paymentMethods,
  editPaymentMethod,
  openCreateDialog,
}: PaymentMethodsBoardProps) => {
  const groups = groupPaymentMethods(paymentMethods);
  const hasOnlyOneMethod = paymentMethods.length === 1;

  if (!groups.length) {
    return <AddPaymentMethodInvitation icon={CreditCardIcon} openCreateDialog={openCreateDialog} />;
  }

  return (
    <Box sx={getBoardStyle()}>
      {groups.map(groupView => (
        <PaymentMethodGroup
          key={groupView.group.labelKey}
          {...groupView}
          hasAddTile={!hasOnlyOneMethod}
          editPaymentMethod={editPaymentMethod}
          openCreateDialog={openCreateDialog}
        />
      ))}
      {hasOnlyOneMethod && <AddPaymentMethodInvitation openCreateDialog={openCreateDialog} />}
    </Box>
  );
};

export default PaymentMethodsBoard;
