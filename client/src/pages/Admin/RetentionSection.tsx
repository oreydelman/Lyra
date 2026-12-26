import { Button, TableContainer, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import TableLayout from '@/components/shared/ui/TableLayout';
import { RetentionCohortDto } from '@/types/Admin';

import { formatRetentionRate } from './formatRetentionRate';
import { getRetentionColumns } from './retentionColumns';
import RetentionTableSkeleton from './RetentionTableSkeleton';
import { useRetention } from './useRetention';
import { getWeekRangeParts } from './weekRange';

const sortNewestFirst = (cohorts: RetentionCohortDto[]): RetentionCohortDto[] =>
  [...cohorts].sort((a, b) => b.weekStart.localeCompare(a.weekStart));

const RetentionSection = () => {
  const { t, i18n } = useTranslation('admin');
  const { data, isLoading, isError, refetch } = useRetention();

  const locale = i18n.language.startsWith('he') ? 'he' : 'en';

  const formatWeek = (cohort: RetentionCohortDto): string => {
    const parts = getWeekRangeParts(cohort.weekStart, cohort.weekEnd, locale);

    if (parts.sameMonth) {
      return t('retention.weekRange', {
        startDay: parts.startDay,
        endDay: parts.endDay,
        month: parts.endMonth,
      });
    }

    return t('retention.weekRangeCrossMonth', {
      startDay: parts.startDay,
      startMonth: parts.startMonth,
      endDay: parts.endDay,
      endMonth: parts.endMonth,
    });
  };

  if (isLoading) {
    return <RetentionTableSkeleton />;
  }

  if (isError) {
    return (
      <Column spacing={1.5} alignItems="flex-start" sx={{ py: 2 }}>
        <Typography variant="body2" color="error">
          {t('retention.error')}
        </Typography>
        <Button size="small" variant="outlined" onClick={() => refetch()}>
          {t('retention.retry')}
        </Button>
      </Column>
    );
  }

  if (!data || data.cohorts.length === 0) {
    return (
      <Column alignItems="center" sx={{ py: 3 }}>
        <Typography variant="body2" color="text.secondary">
          {t('retention.empty')}
        </Typography>
      </Column>
    );
  }

  const cohorts = sortNewestFirst(data.cohorts);

  return (
    <Column spacing={1.5}>
      <TableContainer>
        <TableLayout
          size="small"
          hasHover
          columns={getRetentionColumns(t)}
          rows={cohorts.map(cohort => ({
            id: cohort.weekStart,
            cells: {
              week: formatWeek(cohort),
              signups: cohort.signups,
              d1: formatRetentionRate(cohort.d1Rate),
              d7: formatRetentionRate(cohort.d7Rate),
              activated: formatRetentionRate(cohort.activatedRate),
            },
          }))}
        />
      </TableContainer>

      {data.totals.pendingD7Count > 0 && (
        <Typography variant="caption" color="text.secondary">
          {t('retention.pendingD7', { count: data.totals.pendingD7Count })}
        </Typography>
      )}
    </Column>
  );
};

export default RetentionSection;
