import type { WeekdayScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getWeekdayName } from '@/components/features/yearWrap/format';
import type { NoteInk } from '@/components/features/yearWrap/inks';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import BarChart from '@/components/features/yearWrap/screens/BarChart';

interface WeekdayContentProps {
  screen: WeekdayScreen;
  ink: NoteInk;
}

const WeekdayContent = ({
  screen: { weekday, purchases, byWeekday },
  ink,
}: WeekdayContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const bars = byWeekday.map((value, day) => ({
    id: String(day),
    label: getWeekdayName(day, i18n.language, 'narrow'),
    value,
    isHighlighted: day === weekday,
  }));

  return (
    <Column spacing={2}>
      <Column spacing={0.5}>
        <Typography variant="h5" component="h2" fontWeight={700}>
          {t('weekday.answer')}
        </Typography>
        <AnswerTitle ink={ink}>{getWeekdayName(weekday, i18n.language)}</AnswerTitle>
      </Column>
      <BarChart bars={bars} ink={ink} />
      <Column spacing={0.5}>
        <Typography>{t('weekday.purchases', { count: purchases })}</Typography>
        <Typography variant="body2">{t('weekday.ring')}</Typography>
      </Column>
    </Column>
  );
};

export default WeekdayContent;
