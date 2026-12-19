import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import EntityTile from '@/components/shared/management/EntityTile';
import { getTwoLineClampStyle } from '@/components/shared/management/styles';
import TileMenuButton from '@/components/shared/management/TileMenuButton';
import PaymentMethodCardMenu from '@/pages/PaymentMethods/components/PaymentMethodCard/PaymentMethodCardMenu';
import PaymentTypeBadge from '@/pages/PaymentMethods/components/PaymentTypeBadge';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import {
  getPaymentMethodDisplayName,
  PAYMENT_TYPE_LOCALE_KEY,
} from '@/utils/entities/paymentMethod';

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
    <EntityTile
      isHighlighted={paymentMethod.isPrimary}
      onClick={() => editPaymentMethod(paymentMethod)}
      sx={{ minHeight: 64, display: 'flex', paddingInlineStart: 1.25, py: 0.5 }}
    >
      <Row alignItems="center" spacing={1} sx={{ width: '100%', minWidth: 0 }}>
        <PaymentTypeBadge type={paymentMethod.type} />
        <Column sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            fontWeight={600}
            sx={{ ...getTwoLineClampStyle(), fontSize: { xs: '0.875rem', md: '0.9375rem' } }}
          >
            {title}
          </Typography>
          {paymentMethod.isPrimary && (
            <Row>
              <MetricChip label={t('details.primary')} />
            </Row>
          )}
          {hasName && !paymentMethod.isPrimary && (
            <Typography variant="caption" color="text.secondary" noWrap>
              {typeLabel}
            </Typography>
          )}
        </Column>
        <TileMenuButton
          renderMenu={menu => <PaymentMethodCardMenu paymentMethod={paymentMethod} {...menu} />}
        />
      </Row>
    </EntityTile>
  );
};

export default FlatMethodTile;
