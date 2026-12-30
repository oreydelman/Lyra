import type { WeekdayScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getWeekdayName } from '@/components/features/yearWrap/format';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import { getBodyStyle, getLeadStyle } from '@/components/features/yearWrap/styles';
import MovingText from '@/components/features/yearWrap/text/MovingText';

interface WeekdayContentProps {
  screen: WeekdayScreen;
}

const WeekdayContent = ({ screen: { weekday, purchases } }: WeekdayContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');

  return (
    <Column spacing={0.75}>
      <Typography component="h2" sx={getLeadStyle()}>
        <MovingText>{t('weekday.answer')}</MovingText>
      </Typography>
      <AnswerTitle>{getWeekdayName(weekday, i18n.language)}</AnswerTitle>
      <Typography sx={getBodyStyle()}>
        <MovingText>{t('weekday.purchases', { count: purchases })}</MovingText>
      </Typography>
    </Column>
  );
};

export default WeekdayContent;
