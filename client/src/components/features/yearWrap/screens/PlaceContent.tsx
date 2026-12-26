import type { PlaceScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import GuessResult from '@/components/features/yearWrap/screens/GuessResult';

interface PlaceContentProps {
  screen: PlaceScreen;
  places: number;
  ink: NoteInk;
  guess?: string;
}

const PlaceContent = ({ screen: { name, visits }, places, ink, guess }: PlaceContentProps) => {
  const { t } = useTranslation('yearWrap');

  return (
    <Column spacing={1.5}>
      <Typography variant="h5" component="h2" fontWeight={700}>
        {t('place.answer')}
      </Typography>
      <AnswerTitle ink={ink}>{name}</AnswerTitle>
      <Column spacing={0.5}>
        <GuessResult guess={guess} answer={name} />
        <Typography>
          {t('place.visits', { count: visits })} {places > 1 && t('place.outOf', { count: places })}
        </Typography>
      </Column>
    </Column>
  );
};

export default PlaceContent;
