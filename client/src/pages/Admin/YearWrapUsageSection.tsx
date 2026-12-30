import { Divider, Typography } from '@mui/material';
import { ErrorState } from '@oreydelman/myui';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import UsageBars from './UsageBars';
import UsageBarsSkeleton from './UsageBarsSkeleton';
import { useAdminYearWrap } from './useAdminYearWrap';

const YearWrapUsageSection = () => {
  const { t } = useTranslation('admin');
  const { data, isLoading, refetch } = useAdminYearWrap();

  if (isLoading) {
    return <UsageBarsSkeleton />;
  }

  if (!data) {
    return <ErrorState message={t('yearWrap.error')} onRetry={refetch} />;
  }

  return (
    <Column spacing={2}>
      <Typography variant="caption" color="text.secondary">
        {t('yearWrap.days', { count: data.days })}
      </Typography>
      <UsageBars
        title={t('yearWrap.publicPage.title')}
        scope={t('yearWrap.publicPage.scope')}
        color="info.main"
        rows={data.publicPage.map(({ step, events }) => ({
          key: step,
          label: t(`yearWrap.publicPage.step.${step}`),
          value: events,
        }))}
      />
      <Divider />
      <UsageBars
        title={t('yearWrap.inApp.title')}
        scope={t('yearWrap.inApp.scope')}
        color="success.main"
        rows={data.inApp.map(({ step, entry, people }) => ({
          key: `${step}-${entry}`,
          label: t(`yearWrap.inApp.step.${step}`, { entry: t(`yearWrap.entry.${entry}`) }),
          value: people,
        }))}
      />
    </Column>
  );
};

export default YearWrapUsageSection;
