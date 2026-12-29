import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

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
    <Typography variant="h6" component="p" fontWeight={700}>
      {guess === answer ? t('guess.exact') : t('guess.other', { guess: isolate(guess) })}
    </Typography>
  );
};

// A shop name in English would otherwise reorder the Hebrew sentence around it.
const isolate = (text: string) => `\u2068${text}\u2069`;

export default GuessResult;
