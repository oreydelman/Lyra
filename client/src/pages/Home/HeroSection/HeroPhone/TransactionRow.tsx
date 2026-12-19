import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { DEMO_COLORS } from '@/pages/Home/HeroSection/HeroPhone/demoColors';
import { type DemoEvent } from '@/pages/Home/HeroSection/HeroPhone/demoTimeline';
import {
  getRowAmountStyle,
  getRowIconStyle,
  getRowLabelStyle,
  getRowNameStyle,
  getRowStyle,
} from '@/pages/Home/HeroSection/HeroPhone/styles';

interface TransactionRowProps {
  event: DemoEvent;
  isFloating?: boolean;
}

// Not MyUI's ListRow: this is a drawing of a phone screen with fixed demo colors and sizes,
// not a row of the app.
const TransactionRow = ({ event, isFloating = false }: TransactionRowProps) => {
  const { t } = useTranslation('home');
  const isIncome = event.amount > 0;

  return (
    <Row sx={getRowStyle(isIncome, isFloating)}>
      <Row aria-hidden="true" sx={getRowIconStyle(isIncome)}>
        ₪
      </Row>
      <Column sx={{ minWidth: 0 }}>
        <Typography sx={getRowNameStyle}>{t(`landing.hero.phone.events.${event.id}.name`)}</Typography>
        <Typography sx={getRowLabelStyle}>{t(`landing.hero.phone.events.${event.id}.label`)}</Typography>
      </Column>
      <CurrencyText
        value={event.amount}
        currency="ILS"
        hasSign
        color={isIncome ? DEMO_COLORS.green : DEMO_COLORS.red}
        sx={getRowAmountStyle}
      />
    </Row>
  );
};

export default TransactionRow;
