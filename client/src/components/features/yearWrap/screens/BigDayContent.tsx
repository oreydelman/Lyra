import type { BigDayScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getDayName } from '@/components/features/yearWrap/format';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import { getBodyStyle, getLeadStyle } from '@/components/features/yearWrap/styles';
import MovingText from '@/components/features/yearWrap/text/MovingText';

interface BigDayContentProps {
  screen: BigDayScreen;
}

const BigDayContent = ({ screen: { day, purchases } }: BigDayContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');

  return (
    <Column spacing={0.75}>
      <Typography component="h2" sx={getLeadStyle()}>
        <MovingText>{t('bigDay.answer')}</MovingText>
      </Typography>
      <AnswerTitle>{getDayName(day, i18n.language)}</AnswerTitle>
      <Typography sx={getBodyStyle()}>
        <MovingText>{t('bigDay.purchases', { count: purchases })}</MovingText>
      </Typography>
    </Column>
  );
};

export default BigDayContent;
