import { Row } from '@oreydelman/myui/layout';
import { CardStack, CardStackItem } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import LyraCardMark from '@/pages/PaymentMethods/components/LyraCardMark';
import CardNetworkIcon from '@/pages/PaymentMethods/components/PaymentMethodCard/CardNetworkIcon';
import PaymentMethodMenuButton from '@/pages/PaymentMethods/components/PaymentMethodMenuButton';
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

    if (!card.billingDay) {
      return <span dir="ltr">{digits}</span>;
    }

    return (
      <>
        <span dir="ltr">{digits}</span> · {t('billingDayLabel', { day: card.billingDay })}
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
        <PaymentMethodMenuButton paymentMethod={card} />
      </Row>
    ),
  }));

  return <CardStack items={items} mark={<LyraCardMark />} sx={{ maxWidth: 420 }} />;
};

export default PaymentCardsStack;
