import dayjs from 'dayjs';
import { TFunction } from 'i18next';

export const formatBatchTime = (iso: string, t: TFunction<'mcp'>): string => {
  const date = dayjs(iso);
  const time = date.format('HH:mm');

  if (date.isSame(dayjs(), 'day')) {
    return t('categoryChanges.today', { time });
  }

  if (date.isSame(dayjs().subtract(1, 'day'), 'day')) {
    return t('categoryChanges.yesterday', { time });
  }

  return `${date.format('DD/MM/YYYY')}, ${time}`;
};
