import { Row } from '@oreydelman/myui/layout';
import { MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import EntityTile from '@/components/shared/management/EntityTile';
import TileMenuButton from '@/components/shared/management/TileMenuButton';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import PaymentMethodCardMenu from '@/pages/PaymentMethods/components/PaymentMethodCard/PaymentMethodCardMenu';
import PaymentTypeBadge from '@/pages/PaymentMethods/components/PaymentTypeBadge';
import { getMethodTileStyle, METHOD_ROW } from '@/pages/PaymentMethods/components/styles';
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
      sx={getMethodTileStyle()}
    >
      <ListRowLayout
        {...METHOD_ROW}
        icon={<PaymentTypeBadge type={paymentMethod.type} />}
        title={title}
        subtitle={hasName && !paymentMethod.isPrimary && typeLabel}
        endAction={
          <TileMenuButton
            renderMenu={menu => <PaymentMethodCardMenu paymentMethod={paymentMethod} {...menu} />}
          />
        }
      >
        {paymentMethod.isPrimary && (
          <Row>
            <MetricChip label={t('details.primary')} />
          </Row>
        )}
      </ListRowLayout>
    </EntityTile>
  );
};

export default FlatMethodTile;
