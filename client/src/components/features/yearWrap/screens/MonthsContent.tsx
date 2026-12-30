import type { MonthsScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getMonthNameOf } from '@/components/features/yearWrap/format';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import { getBodyStyle, getLeadStyle, WRAP_COLORS } from '@/components/features/yearWrap/styles';
import MovingBlock from '@/components/features/yearWrap/text/MovingBlock';
import MovingText from '@/components/features/yearWrap/text/MovingText';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface MonthsContentProps {
  screen: MonthsScreen;
  currency?: string;
}

const MonthsContent = ({
  screen: { busiest, calmest, leavesOutBills },
  currency,
}: MonthsContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const notes = [
    calmest && t('months.calmest', { month: getMonthNameOf(calmest.month, i18n.language) }),
    leavesOutBills && t('months.leavesOutBills'),
  ].filter(Boolean);

  return (
    <Column spacing={0.75}>
      <Typography component="h2" sx={getLeadStyle()}>
        <MovingText>{t('months.answer')}</MovingText>
      </Typography>
      <AnswerTitle>{getMonthNameOf(busiest.month, i18n.language)}</AnswerTitle>
      <MovingBlock alignItems="flex-start">
        <CurrencyText
          value={Math.round(busiest.total)}
          currency={currency}
          sx={{ color: WRAP_COLORS.fact, fontSize: '1.5rem', fontWeight: 700 }}
        />
      </MovingBlock>
      {notes.length > 0 && (
        <Typography sx={getBodyStyle()}>
          <MovingText>{notes.join(' ')}</MovingText>
        </Typography>
      )}
    </Column>
  );
};

export default MonthsContent;
