import type { WrapPeriod } from '@lyra/shared';
import { Button, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getPartOfYear, getPeriodTitle } from '@/components/features/yearWrap/format';
import type { NoteInk } from '@/components/features/yearWrap/inks';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import { getFilledButtonStyle } from '@/components/features/yearWrap/styles';

interface IntroContentProps {
  period: WrapPeriod;
  ink: NoteInk;
  start: () => void;
}

const IntroContent = ({ period, ink, start }: IntroContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const partOfYear = getPartOfYear(period, i18n.language);

  return (
    <Column spacing={3}>
      <Column spacing={1}>
        <AnswerTitle ink={ink}>{getPeriodTitle(period, i18n.language)}</AnswerTitle>
        <Typography variant="h5" component="h2" fontWeight={700}>
          {t(`period.${period.kind}`)}
        </Typography>
        {partOfYear && <Typography>{t('period.partOfYear', partOfYear)}</Typography>}
      </Column>
      <Button size="large" onClick={start} sx={getFilledButtonStyle(ink)}>
        {t('intro.start')}
      </Button>
    </Column>
  );
};

export default IntroContent;
