import { getWrapSeason, ReadyWrap } from '@lyra/shared';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  buildSampleWrap,
  SampleNames,
} from '@/components/features/yearWrap/sample/buildSampleWrap';
import { getIsraelToday } from '@/utils/israelToday';

export const useSampleWrap = (): ReadyWrap => {
  const { t } = useTranslation('yearWrap');

  return useMemo(() => {
    const names = t('sample', { returnObjects: true }) as SampleNames;

    return buildSampleWrap(getWrapSeason(getIsraelToday()).year, names);
  }, [t]);
};
