import { Box } from '@mui/material';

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
}: PaymentMethodsBoardProps) => (
  <Box sx={getBoardStyle()}>
    {groupPaymentMethods(paymentMethods).map(groupView => (
      <PaymentMethodGroup
        key={groupView.group.labelKey}
        {...groupView}
        editPaymentMethod={editPaymentMethod}
        openCreateDialog={openCreateDialog}
      />
    ))}
  </Box>
);

export default PaymentMethodsBoard;
