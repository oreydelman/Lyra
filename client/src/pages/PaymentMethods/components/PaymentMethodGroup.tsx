import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import AddPaymentMethodInvitation from '@/pages/PaymentMethods/components/AddPaymentMethodInvitation';
import FlatMethodTile from '@/pages/PaymentMethods/components/FlatMethodTile';
import PaymentCardsStack from '@/pages/PaymentMethods/components/PaymentCardsStack';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import { PaymentTypeGroup } from '@/utils/entities/paymentMethod';

interface PaymentMethodGroupProps {
  group: PaymentTypeGroup;
  methods: PaymentMethodDto[];
  isCardsGroup: boolean;
  hasInvitation: boolean;
  editPaymentMethod: (paymentMethod: PaymentMethodDto) => void;
  openCreateDialog: () => void;
}

const PaymentMethodGroup = ({
  group,
  methods,
  isCardsGroup,
  hasInvitation,
  editPaymentMethod,
  openCreateDialog,
}: PaymentMethodGroupProps) => {
  const { t } = useTranslation('paymentMethods');
  const invitation = hasInvitation && (
    <AddPaymentMethodInvitation hasAnyMethod openCreateDialog={openCreateDialog} />
  );

  return (
    <Column spacing={1.5} sx={{ minWidth: 0 }}>
      <Typography
        variant="overline"
        sx={{ fontWeight: 700, letterSpacing: 1.2, color: 'text.secondary', lineHeight: 1 }}
      >
        {t(group.labelKey)}
      </Typography>
      {isCardsGroup ? (
        <Row spacing={2} sx={{ flexWrap: 'wrap', rowGap: 2, alignItems: 'flex-start' }}>
          <PaymentCardsStack cards={methods} editPaymentMethod={editPaymentMethod} />
          {invitation}
        </Row>
      ) : (
        <Column spacing={1.5}>
          {methods.map(method => (
            <FlatMethodTile
              key={method._id}
              paymentMethod={method}
              editPaymentMethod={editPaymentMethod}
            />
          ))}
          {invitation}
        </Column>
      )}
    </Column>
  );
};

export default PaymentMethodGroup;
