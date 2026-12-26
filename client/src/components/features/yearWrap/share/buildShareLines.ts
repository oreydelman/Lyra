import type { ReadyWrap, WrapScreen } from '@lyra/shared';
import type { TFunction } from 'i18next';

import { getMonthNameOf, getWeekdayName } from '@/components/features/yearWrap/format';
import type { ShareCardLine } from '@/components/features/yearWrap/share/drawShareCard';

export const SHARE_LINE_KINDS = ['purchases', 'place', 'weekday', 'month'] as const;

export type ShareLineKind = (typeof SHARE_LINE_KINDS)[number];

/** Where someone shops says more about them than the rest, so they add it themselves. */
export const LINES_SHOWN_AT_FIRST: ShareLineKind[] = ['purchases', 'weekday', 'month'];

export type ShareLine = ShareCardLine & { kind: ShareLineKind };

/** Everything the picture could say. Amounts are left out on purpose: people post this publicly. */
export const buildShareLines = (
  { purchases, screens }: ReadyWrap,
  t: TFunction<'yearWrap'>,
  locale: string
): ShareLine[] => {
  const values: Record<ShareLineKind, string | undefined> = {
    purchases: String(purchases),
    place: findScreen(screens, 'place')?.name,
    weekday: toWeekday(findScreen(screens, 'weekday')?.weekday, locale),
    month: toMonth(findScreen(screens, 'months')?.busiest.month, locale),
  };

  return SHARE_LINE_KINDS.flatMap(kind => {
    const value = values[kind];

    return value === undefined ? [] : [{ kind, label: t(`summary.lines.${kind}`), value }];
  });
};

const findScreen = <Kind extends WrapScreen['kind']>(screens: WrapScreen[], kind: Kind) =>
  screens.find((screen): screen is Extract<WrapScreen, { kind: Kind }> => screen.kind === kind);

const toWeekday = (weekday: number | undefined, locale: string) =>
  weekday === undefined ? undefined : getWeekdayName(weekday, locale);

const toMonth = (month: string | undefined, locale: string) =>
  month === undefined ? undefined : getMonthNameOf(month, locale);
