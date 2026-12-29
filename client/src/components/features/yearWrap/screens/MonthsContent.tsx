import type { MonthsScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getMonthLetter, getMonthNameOf } from '@/components/features/yearWrap/format';
import type { NoteInk } from '@/components/features/yearWrap/inks';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import BarChart from '@/components/features/yearWrap/screens/BarChart';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface MonthsContentProps {
  screen: MonthsScreen;
  ink: NoteInk;
  currency?: string;
}

const MonthsContent = ({
  screen: { busiest, calmest, totals, leavesOutBills },
  ink,
  currency,
}: MonthsContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const bars = totals.map(({ month, total }) => ({
    id: month,
    label: getMonthLetter(month, i18n.language),
    value: total,
    isHighlighted: month === busiest.month,
  }));

  return (
    <Column spacing={2}>
      <Column spacing={0.5}>
        <Typography variant="h5" component="h2" fontWeight={700}>
          {t('months.answer')}
        </Typography>
        <AnswerTitle ink={ink}>{getMonthNameOf(busiest.month, i18n.language)}</AnswerTitle>
        <CurrencyText
          value={Math.round(busiest.total)}
          currency={currency}
          variant="h5"
          fontWeight={700}
          sx={{ alignSelf: 'flex-start' }}
        />
      </Column>
      <BarChart bars={bars} ink={ink} />
      <Typography>
        {calmest && t('months.calmest', { month: getMonthNameOf(calmest.month, i18n.language) })}{' '}
        {leavesOutBills && t('months.leavesOutBills')}
      </Typography>
    </Column>
  );
};

export default MonthsContent;
