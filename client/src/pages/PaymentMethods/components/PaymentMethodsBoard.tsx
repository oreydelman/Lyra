import { Box } from '@mui/material';

import FlatMethodTile from '@/pages/PaymentMethods/components/FlatMethodTile';
import PaymentCardsStack from '@/pages/PaymentMethods/components/PaymentCardsStack';
import PaymentMethodGroup from '@/pages/PaymentMethods/components/PaymentMethodGroup';
import { getBoardStyle, getMethodListStyle } from '@/pages/PaymentMethods/components/styles';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import { groupPaymentMethods, PaymentMethodGroupView } from '@/utils/entities/paymentMethod';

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
  const renderMethods = ({ methods, isCardsGroup }: PaymentMethodGroupView) => {
    if (!methods.length) {
      return null;
    }

    if (isCardsGroup) {
      return <PaymentCardsStack cards={methods} editPaymentMethod={editPaymentMethod} />;
    }

    return (
      <Box sx={getMethodListStyle()}>
        {methods.map(method => (
          <FlatMethodTile
            key={method._id}
            paymentMethod={method}
            editPaymentMethod={editPaymentMethod}
          />
        ))}
      </Box>
    );
  };

  return (
    <Box sx={getBoardStyle()}>
      {groupPaymentMethods(paymentMethods).map(groupView => (
        <PaymentMethodGroup
          key={groupView.group.labelKey}
          group={groupView.group}
          openCreateDialog={openCreateDialog}
        >
          {renderMethods(groupView)}
        </PaymentMethodGroup>
      ))}
    </Box>
  );
};

export default PaymentMethodsBoard;
