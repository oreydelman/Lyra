import type { BigDayScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getDayName } from '@/components/features/yearWrap/format';
import type { NoteInk } from '@/components/features/yearWrap/inks';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';

interface BigDayContentProps {
  screen: BigDayScreen;
  ink: NoteInk;
}

const BigDayContent = ({ screen: { day, purchases }, ink }: BigDayContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');

  return (
    <Column spacing={1.5}>
      <Typography variant="h5" component="h2" fontWeight={700}>
        {t('bigDay.answer')}
      </Typography>
      <AnswerTitle ink={ink}>{getDayName(day, i18n.language)}</AnswerTitle>
      <Typography>{t('bigDay.purchases', { count: purchases })}</Typography>
    </Column>
  );
};

export default BigDayContent;
