import { Button, Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { FailureReportDto } from '@/types/Admin';

import FailureCountRow from './FailureCountRow';
import FailureGroup from './FailureGroup';
import { useAdminFailures } from './useAdminFailures';
import WhatFailedSkeleton from './WhatFailedSkeleton';

const hasNothingFailed = (report: FailureReportDto) =>
  report.importFailures.length === 0 &&
  report.crashes.length === 0 &&
  report.firstTransaction.neverSavedPeople === 0;

const WhatFailedSection = () => {
  const { t } = useTranslation('admin');
  const { data, isLoading, isError, refetch } = useAdminFailures();

  if (isLoading) {
    return <WhatFailedSkeleton />;
  }

  if (isError || !data) {
    return (
      <Column spacing={1.5} alignItems="flex-start" sx={{ py: 2 }}>
        <Typography variant="body2" color="error">
          {t('failures.error')}
        </Typography>
        <Button size="small" variant="outlined" onClick={() => refetch()}>
          {t('failures.retry')}
        </Button>
      </Column>
    );
  }

  const scopeNote = t('failures.scope', { days: data.days });

  if (hasNothingFailed(data)) {
    return (
      <Column spacing={1.5}>
        <Typography variant="caption" color="text.secondary">
          {scopeNote}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('failures.empty')}
        </Typography>
      </Column>
    );
  }

  const { firstTransaction } = data;

  return (
    <Column spacing={2}>
      <Typography variant="caption" color="text.secondary">
        {scopeNote}
      </Typography>
      <Column spacing={2} divider={<Divider />}>
        <FailureGroup
          title={t('failures.imports.title')}
          emptyText={t('failures.imports.empty')}
          isEmpty={data.importFailures.length === 0}
        >
          {data.importFailures.map(row => (
            <FailureCountRow
              key={row.key}
              label={t(`failures.imports.reason.${row.key}`, { defaultValue: row.key })}
              people={row.people}
              events={row.events}
            />
          ))}
        </FailureGroup>
        <FailureGroup
          title={t('failures.firstTransaction.title')}
          emptyText={t('failures.firstTransaction.empty')}
          isEmpty={firstTransaction.startedPeople === 0}
        >
          <FailureCountRow
            label={t('failures.firstTransaction.started')}
            people={firstTransaction.startedPeople}
            events={firstTransaction.events}
          />
          <FailureCountRow
            label={t('failures.firstTransaction.neverSaved')}
            people={firstTransaction.neverSavedPeople}
          />
        </FailureGroup>
        <FailureGroup
          title={t('failures.crashes.title')}
          emptyText={t('failures.crashes.empty')}
          isEmpty={data.crashes.length === 0}
        >
          {data.crashes.map(row => (
            <FailureCountRow
              key={row.key}
              label={row.key}
              people={row.people}
              events={row.events}
              isPath
            />
          ))}
        </FailureGroup>
      </Column>
    </Column>
  );
};

export default WhatFailedSection;
