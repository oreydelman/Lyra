import type { CountScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import GuessResult from '@/components/features/yearWrap/screens/GuessResult';
import { getBodyStyle, getCountStyle, getTitleStyle } from '@/components/features/yearWrap/styles';
import MovingText from '@/components/features/yearWrap/text/MovingText';
import RollingCount from '@/components/features/yearWrap/text/RollingCount';

interface CountContentProps {
  screen: CountScreen;
  guess?: string;
}

const LONG_ENOUGH_TO_SHRINK = 15;

const CountContent = ({ screen: { purchases, pace }, guess }: CountContentProps) => {
  const { t } = useTranslation('yearWrap');

  return (
    <Column spacing={0.75}>
      <Typography component="p" sx={getCountStyle()}>
        <RollingCount value={purchases} />
      </Typography>
      <Typography component="h2" sx={getTitleStyle(LONG_ENOUGH_TO_SHRINK)}>
        <MovingText by="letter">{t('count.answer')}</MovingText>
      </Typography>
      <GuessResult guess={guess} answer={String(purchases)} />
      {pace && (
        <Typography sx={getBodyStyle()}>
          <MovingText>{t(`count.pace.${pace.unit}`, { count: pace.purchases })}</MovingText>
        </Typography>
      )}
      <Typography sx={getBodyStyle()}>
        <MovingText>{t('count.touch')}</MovingText>
      </Typography>
    </Column>
  );
};

export default CountContent;
