import { Box, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { AddTile } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import FlatMethodTile from '@/pages/PaymentMethods/components/FlatMethodTile';
import PaymentCardsStack from '@/pages/PaymentMethods/components/PaymentCardsStack';
import { getMethodListStyle } from '@/pages/PaymentMethods/components/styles';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import { PaymentMethodGroupView } from '@/utils/entities/paymentMethod';

type PaymentMethodGroupProps = PaymentMethodGroupView & {
  hasAddTile: boolean;
  editPaymentMethod: (paymentMethod: PaymentMethodDto) => void;
  openCreateDialog: () => void;
};

const PaymentMethodGroup = ({
  group,
  methods,
  isCardsGroup,
  hasAddTile,
  editPaymentMethod,
  openCreateDialog,
}: PaymentMethodGroupProps) => {
  const { t } = useTranslation('paymentMethods');
  const groupName = group.labelKey.split('.')[1];

  return (
    <Column spacing={1.25} sx={{ minWidth: 0 }}>
      <Typography component="h2" variant="body2" fontWeight={600} color="text.secondary">
        {t(group.labelKey)}
      </Typography>
      {isCardsGroup ? (
        <PaymentCardsStack cards={methods} editPaymentMethod={editPaymentMethod} />
      ) : (
        <Box sx={getMethodListStyle()}>
          {methods.map(method => (
            <FlatMethodTile
              key={method._id}
              paymentMethod={method}
              editPaymentMethod={editPaymentMethod}
            />
          ))}
        </Box>
      )}
      {hasAddTile && (
        <AddTile
          variant="bar"
          label={t(`addInGroup.${groupName}`)}
          onClick={openCreateDialog}
          sx={{ minHeight: 48 }}
        />
      )}
    </Column>
  );
};

export default PaymentMethodGroup;
