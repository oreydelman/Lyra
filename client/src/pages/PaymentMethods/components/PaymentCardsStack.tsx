import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import TileMenuButton from '@/components/shared/management/TileMenuButton';
import CardStack, { CardStackItem } from '@/pages/PaymentMethods/components/CardStack';
import LyraCardMark from '@/pages/PaymentMethods/components/LyraCardMark';
import CardNetworkIcon from '@/pages/PaymentMethods/components/PaymentMethodCard/CardNetworkIcon';
import PaymentMethodCardMenu from '@/pages/PaymentMethods/components/PaymentMethodCard/PaymentMethodCardMenu';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import { getPaymentMethodDisplayName } from '@/utils/entities/paymentMethod';

interface PaymentCardsStackProps {
  cards: PaymentMethodDto[];
  editPaymentMethod: (paymentMethod: PaymentMethodDto) => void;
}

const PaymentCardsStack = ({ cards, editPaymentMethod }: PaymentCardsStackProps) => {
  const { t } = useTranslation('paymentMethods');

  const describeCaption = (card: PaymentMethodDto) => {
    const digits = `•••• ${card.lastFourDigits ?? '0000'}`;

    const detail =
      card.type === 'Debit'
        ? t('types.debit')
        : card.billingDay && t('billingDayLabel', { day: card.billingDay });

    return (
      <>
        <span dir="ltr">{digits}</span>
        {detail ? ` · ${detail}` : null}
      </>
    );
  };

  const items: CardStackItem[] = cards.map(card => ({
    id: card._id,
    title: getPaymentMethodDisplayName(card, t),
    badge: card.isPrimary ? t('details.primary') : undefined,
    caption: describeCaption(card),
    tone: card.type === 'Debit' ? 'neutral' : 'primary',
    onClick: () => editPaymentMethod(card),
    action: (
      <Row alignItems="center" spacing={0.5}>
        <CardNetworkIcon name={card.name} />
        <TileMenuButton
          renderMenu={menu => <PaymentMethodCardMenu paymentMethod={card} {...menu} />}
        />
      </Row>
    ),
  }));

  return (
    <CardStack items={items} mark={<LyraCardMark />} sx={{ maxWidth: { xs: 420, md: 'none' } }} />
  );
};

export default PaymentCardsStack;
