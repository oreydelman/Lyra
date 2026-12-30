import type { ReadyWrap } from '@lyra/shared';
import type { TFunction } from 'i18next';

import { getPeriodTitle } from '@/components/features/yearWrap/format';
import type { ShareCard, ShareCardLine } from '@/components/features/yearWrap/share/drawShareCard';
import { ROUTES } from '@/constants/Routes';
import { SITE_URL } from '@/constants/Site';

const ADDRESS = `${new URL(SITE_URL).host}${ROUTES.YEAR_WRAP_URL}`;

/** What the picture is made from. The strips and the logo are added when it is drawn. */
export type SharePicture = Omit<ShareCard, 'logo' | 'art'> & { wrap: ReadyWrap; locale: string };

export const toSharePicture = (
  wrap: ReadyWrap,
  lines: ShareCardLine[],
  t: TFunction<'yearWrap'>,
  locale: string
): SharePicture => ({
  wrap,
  locale,
  title: getPeriodTitle(wrap.period, locale),
  isYear: wrap.period.year !== null && wrap.period.kind === 'year',
  subtitle: t(`period.${wrap.period.kind}`),
  lines,
  days: wrap.days,
  address: ADDRESS,
  isRtl: locale === 'he',
});
