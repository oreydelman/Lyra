import { Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { FailureReportDto } from '@/types/Admin';

import FailureCountRow from './FailureCountRow';
import FailureGroup from './FailureGroup';

interface WhatFailedSectionProps {
  report: FailureReportDto;
}

const WhatFailedSection = ({ report }: WhatFailedSectionProps) => {
  const { t } = useTranslation('admin');
  const { importFailures, firstTransaction, crashes } = report;

  return (
    <Column spacing={2}>
      <Typography variant="caption" color="text.secondary">
        {t('failures.scope', { days: report.days })}
      </Typography>

      <FailureGroup
        title={t('failures.imports.title')}
        emptyText={t('failures.imports.empty')}
        isEmpty={importFailures.length === 0}
      >
        {importFailures.map(row => (
          <FailureCountRow
            key={row.key}
            label={t(`failures.imports.reason.${row.key}`, { defaultValue: row.key })}
            people={row.people}
            events={row.events}
          />
        ))}
      </FailureGroup>

      <Divider />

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

      <Divider />

      <FailureGroup
        title={t('failures.crashes.title')}
        emptyText={t('failures.crashes.empty')}
        isEmpty={crashes.length === 0}
      >
        {crashes.map(row => (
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
  );
};

export default WhatFailedSection;
