import { TFunction } from 'i18next';

import { TableColumn } from '@/components/shared/ui/TableLayout';

export type RetentionColumn = 'week' | 'signups' | 'd1' | 'd7' | 'activated';

const TEXT = { sx: { fontSize: 13 } };

export const getRetentionColumns = (t: TFunction<'admin'>): TableColumn<RetentionColumn>[] => [
  { key: 'week', label: t('retention.weekColumn'), textProps: TEXT },
  {
    key: 'signups',
    label: t('retention.signups'),
    align: 'center',
    textProps: { sx: { fontSize: 13, fontWeight: 600 } },
  },
  { key: 'd1', label: t('retention.d1'), align: 'center', textProps: TEXT },
  { key: 'd7', label: t('retention.d7'), align: 'center', textProps: TEXT },
  { key: 'activated', label: t('retention.activated'), align: 'center', textProps: TEXT },
];
