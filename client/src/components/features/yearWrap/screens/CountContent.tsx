import type { CountScreen } from '@lyra/shared';
import { Box, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Column } from '@oreydelman/myui/layout';
import { useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import GuessResult from '@/components/features/yearWrap/screens/GuessResult';
import { useCountUp } from '@/components/features/yearWrap/screens/useCountUp';
import { getHatchStyle, getTitleStyle } from '@/components/features/yearWrap/styles';

interface CountContentProps {
  screen: CountScreen;
  ink: NoteInk;
  guess?: string;
}

const CountContent = ({ screen: { purchases, pace }, ink, guess }: CountContentProps) => {
  const { t } = useTranslation('yearWrap');
  const isStill = useReducedMotion() ?? false;
  const count = useCountUp(purchases, isStill);

  return (
    <Column spacing={1.5}>
      <Column>
        {/* Screen readers get the final number once instead of every number on the way to it. */}
        <Typography
          component="p"
          aria-hidden
          sx={[getTitleStyle(String(purchases).length), getHatchStyle(ink)].flat()}
        >
          {count}
        </Typography>
        <Box component="span" sx={visuallyHidden}>
          {purchases}
        </Box>
        <Typography variant="h5" component="h2" fontWeight={700}>
          {t('count.answer')}
        </Typography>
      </Column>
      <Column spacing={0.5}>
        <GuessResult guess={guess} answer={String(purchases)} />
        {pace && <Typography>{t(`count.pace.${pace.unit}`, { count: pace.purchases })}</Typography>}
      </Column>
    </Column>
  );
};

export default CountContent;
