import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getDaysName } from '@/components/features/yearWrap/format';
import type { SceneName } from '@/components/features/yearWrap/scene/layouts';
import type { SceneData } from '@/components/features/yearWrap/scene/sceneData';
import { getChipFactsStyle, getChipTitleStyle } from '@/components/features/yearWrap/scene/styles';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface StripChipProps {
  data: SceneData;
  strip: number;
  view: SceneName;
  placeName?: string;
  currency?: string;
}

/** What one strip stands for: a day, or a bill on the screen of bills. */
const StripChip = ({ data, strip, view, placeName, currency }: StripChipProps) => {
  const { t, i18n } = useTranslation('yearWrap');

  if (view === 'repeats') {
    const { name, monthlyAmount } = data.bills[strip % data.bills.length];

    return (
      <>
        <Typography sx={getChipTitleStyle()} dir="auto">
          {name}
        </Typography>
        <Row sx={getChipFactsStyle()}>
          <CurrencyText
            value={Math.round(monthlyAmount)}
            currency={currency}
            sx={{ font: 'inherit' }}
          />
          <span>{t('day.monthly')}</span>
        </Row>
      </>
    );
  }

  const { day, lastDay, purchases, total, isAtTopPlace } = data.days[data.dayOfStrip[strip]];

  return (
    <>
      <Typography sx={getChipTitleStyle()}>{getDaysName(day, lastDay, i18n.language)}</Typography>
      <Row sx={getChipFactsStyle()}>
        {view === 'place' && isAtTopPlace && <bdi>{placeName}</bdi>}
        {!(view === 'place' && isAtTopPlace) && (
          <span>{t('day.purchases', { count: purchases })}</span>
        )}
        {!(view === 'place' && isAtTopPlace) && purchases > 0 && (
          <CurrencyText value={Math.round(total)} currency={currency} sx={{ font: 'inherit' }} />
        )}
      </Row>
    </>
  );
};

export default StripChip;
