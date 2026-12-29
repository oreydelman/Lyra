import { getWrapSeason, ReadyWrap } from '@lyra/shared';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  buildSampleWrap,
  SampleKind,
  SampleNames,
} from '@/components/features/yearWrap/sample/buildSampleWrap';
import { getIsraelToday } from '@/utils/israelToday';

export const useSampleWrap = (kind: SampleKind): ReadyWrap => {
  const { t } = useTranslation('yearWrap');

  return useMemo(() => {
    const names = t('sample', { returnObjects: true }) as SampleNames;

    return buildSampleWrap(kind, getWrapSeason(getIsraelToday()).year, names);
  }, [kind, t]);
};
