import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { WRAP_COLORS } from '@/components/features/yearWrap/styles';
import MovingBlock from '@/components/features/yearWrap/text/MovingBlock';

interface GuessResultProps {
  guess?: string;
  answer: string;
}

const GuessResult = ({ guess, answer }: GuessResultProps) => {
  const { t } = useTranslation('yearWrap');

  if (guess === undefined) {
    return null;
  }

  return (
    <MovingBlock>
      <Typography sx={{ color: WRAP_COLORS.fact, fontSize: '1.1rem', fontWeight: 700 }}>
        {guess === answer ? t('guess.exact') : t('guess.other', { guess: isolate(guess) })}
      </Typography>
    </MovingBlock>
  );
};

// A shop name in English would otherwise reorder the Hebrew sentence around it.
const isolate = (text: string) => `\u2068${text}\u2069`;

export default GuessResult;
