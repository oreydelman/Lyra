import type { WrapPeriod } from '@lyra/shared';
import { Button, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getPartOfYear, getPeriodTitle } from '@/components/features/yearWrap/format';
import { isStripADay } from '@/components/features/yearWrap/scene/sceneData';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import {
  getBodyStyle,
  getLeadStyle,
  getMainButtonStyle,
} from '@/components/features/yearWrap/styles';
import MovingBlock from '@/components/features/yearWrap/text/MovingBlock';
import MovingText from '@/components/features/yearWrap/text/MovingText';

interface IntroContentProps {
  period: WrapPeriod;
  start: () => void;
}

const IntroContent = ({ period, start }: IntroContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const partOfYear = getPartOfYear(period, i18n.language);
  // The strips spell the year themselves, so only other periods need it in words.
  const hasOwnTitle = period.kind !== 'year' || period.year === null;

  return (
    <Column spacing={2.5}>
      <Column spacing={0.75}>
        {hasOwnTitle && (
          <Typography component="p" sx={getLeadStyle()}>
            <MovingText>{getPeriodTitle(period, i18n.language)}</MovingText>
          </Typography>
        )}
        <AnswerTitle component="h2">{t(`period.${period.kind}`)}</AnswerTitle>
        {partOfYear && (
          <Typography sx={getBodyStyle()}>
            <MovingText>{t('period.partOfYear', partOfYear)}</MovingText>
          </Typography>
        )}
        {isStripADay(period) && (
          <Typography sx={getBodyStyle()}>
            <MovingText>{t('intro.strips')}</MovingText>
          </Typography>
        )}
      </Column>
      <MovingBlock>
        <Button onClick={start} sx={getMainButtonStyle()}>
          {t('intro.start')}
        </Button>
      </MovingBlock>
    </Column>
  );
};

export default IntroContent;
