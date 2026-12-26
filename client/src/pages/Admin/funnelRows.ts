import { AnalyticsOverviewDto } from '@/types/Admin';

export interface FunnelRow {
  labelKey: string;
  color: string;
  getValue: (data: AnalyticsOverviewDto) => number;
}

export const FUNNEL_ROWS: FunnelRow[] = [
  { labelKey: 'funnel.signedUp', color: 'text.secondary', getValue: data => data.totalUsers },
  { labelKey: 'funnel.onboarded', color: 'info.main', getValue: data => data.activatedUsers },
  {
    labelKey: 'funnel.firstTx',
    color: 'success.main',
    getValue: data => data.usersWithTransactions,
  },
  {
    labelKey: 'funnel.recurringSet',
    color: 'warning.main',
    getValue: data => data.usersWithRecurring,
  },
  {
    labelKey: 'funnel.pwaInstalled',
    color: 'secondary.main',
    getValue: data => data.eventCounts.pwa_installed ?? 0,
  },
];

export const ADOPTION_ROWS: FunnelRow[] = [
  {
    labelKey: 'adoption.transactions',
    color: 'text.secondary',
    getValue: data => data.usersWithTransactions,
  },
  {
    labelKey: 'adoption.recurring',
    color: 'info.main',
    getValue: data => data.usersWithRecurring,
  },
  {
    labelKey: 'adoption.csvImport',
    color: 'warning.main',
    getValue: data => data.usersWithImports,
  },
  {
    labelKey: 'adoption.customCategories',
    color: 'success.main',
    getValue: data => data.usersWithCustomCategories,
  },
];
