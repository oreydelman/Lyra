import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ClickableCard, MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import FlatCardTypeIcon from '@/pages/PaymentMethods/components/PaymentMethodCard/FlatCardTypeIcon';
import PaymentMethodMenuButton from '@/pages/PaymentMethods/components/PaymentMethodMenuButton';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import { getPaymentMethodDisplayName, PAYMENT_TYPE_LOCALE_KEY } from '@/utils/entities/paymentMethod';

interface FlatMethodTileProps {
  paymentMethod: PaymentMethodDto;
  editPaymentMethod: (paymentMethod: PaymentMethodDto) => void;
}

const FlatMethodTile = ({ paymentMethod, editPaymentMethod }: FlatMethodTileProps) => {
  const { t } = useTranslation('paymentMethods');
  const typeLabel = t(`types.${PAYMENT_TYPE_LOCALE_KEY[paymentMethod.type]}`);
  const hasName = !!paymentMethod.name || !!paymentMethod.key;
  const title = hasName ? getPaymentMethodDisplayName(paymentMethod, t) : typeLabel;

  return (
    <ClickableCard
      isHighlighted={paymentMethod.isPrimary}
      onClick={() => editPaymentMethod(paymentMethod)}
      sx={{ height: 80 }}
    >
      <Row alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
        <FlatCardTypeIcon type={paymentMethod.type} />
        <Column spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
          <Row alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={700} noWrap>
              {title}
            </Typography>
            {paymentMethod.isPrimary && <MetricChip label={t('details.primary')} />}
          </Row>
          {hasName && (
            <Typography variant="caption" color="text.secondary" noWrap>
              {typeLabel}
            </Typography>
          )}
        </Column>
        <PaymentMethodMenuButton paymentMethod={paymentMethod} />
      </Row>
    </ClickableCard>
  );
};

export default FlatMethodTile;
