import type { PlaceScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import GuessResult from '@/components/features/yearWrap/screens/GuessResult';
import { getBodyStyle, getLeadStyle } from '@/components/features/yearWrap/styles';
import MovingText from '@/components/features/yearWrap/text/MovingText';

interface PlaceContentProps {
  screen: PlaceScreen;
  places: number;
  guess?: string;
}

const PlaceContent = ({ screen: { name, visits }, places, guess }: PlaceContentProps) => {
  const { t } = useTranslation('yearWrap');
  const visited = t('place.visits', { count: visits });

  return (
    <Column spacing={0.75}>
      <Typography component="h2" sx={getLeadStyle()}>
        <MovingText>{t('place.answer')}</MovingText>
      </Typography>
      <AnswerTitle>{name}</AnswerTitle>
      <GuessResult guess={guess} answer={name} />
      <Typography sx={getBodyStyle()}>
        <MovingText>
          {places > 1 ? `${visited} ${t('place.outOf', { count: places })}` : visited}
        </MovingText>
      </Typography>
    </Column>
  );
};

export default PlaceContent;
