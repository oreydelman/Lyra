import type { ReadyWrap } from '@lyra/shared';
import type { TFunction } from 'i18next';

import { getPeriodTitle } from '@/components/features/yearWrap/format';
import type { ShareCard, ShareCardLine } from '@/components/features/yearWrap/share/drawShareCard';
import { ROUTES } from '@/constants/Routes';
import { SITE_URL } from '@/constants/Site';

const ADDRESS = `${new URL(SITE_URL).host}${ROUTES.YEAR_WRAP_URL}`;

export const toShareCard = (
  { period, pattern }: ReadyWrap,
  lines: ShareCardLine[],
  t: TFunction<'yearWrap'>,
  locale: string
): Omit<ShareCard, 'logo'> => ({
  title: getPeriodTitle(period, locale),
  subtitle: t(`period.${period.kind}`),
  lines,
  pattern,
  address: ADDRESS,
  isRtl: locale === 'he',
});
