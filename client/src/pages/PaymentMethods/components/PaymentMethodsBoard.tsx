import { Box } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import AddPaymentMethodInvitation from '@/pages/PaymentMethods/components/AddPaymentMethodInvitation';
import PaymentMethodGroup from '@/pages/PaymentMethods/components/PaymentMethodGroup';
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
    return <AddPaymentMethodInvitation hasAnyMethod={false} openCreateDialog={openCreateDialog} />;
  }

  return (
    <Column>
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 3, md: 4 },
          gridTemplateColumns: { xs: '1fr', md: `repeat(${groups.length}, minmax(0, 1fr))` },
          alignItems: 'start',
        }}
      >
        {groups.map(({ group, methods, isCardsGroup }) => (
          <PaymentMethodGroup
            key={group.labelKey}
            group={group}
            methods={methods}
            isCardsGroup={isCardsGroup}
            hasInvitation={hasOnlyOneMethod}
            editPaymentMethod={editPaymentMethod}
            openCreateDialog={openCreateDialog}
          />
        ))}
      </Box>
    </Column>
  );
};

export default PaymentMethodsBoard;
