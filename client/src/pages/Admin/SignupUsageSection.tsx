import { Divider, Typography } from '@mui/material';
import { ErrorState } from '@oreydelman/myui';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { NEW_ACCOUNT_STEPS } from '@/types/Admin';

import UsageBars from './UsageBars';
import UsageBarsSkeleton from './UsageBarsSkeleton';
import { useAdminSignups } from './useAdminSignups';

const SignupUsageSection = () => {
  const { t } = useTranslation('admin');
  const { data, isLoading, refetch } = useAdminSignups();

  if (isLoading) {
    return <UsageBarsSkeleton />;
  }

  if (!data) {
    return <ErrorState message={t('signupReport.error')} onRetry={refetch} />;
  }

  return (
    <Column spacing={2} divider={<Divider />}>
      <Typography variant="caption" color="text.secondary">
        {t('signupReport.days', { count: data.days })}
      </Typography>
      <UsageBars
        title={t('signupReport.steps.title')}
        scope={t('signupReport.steps.scope')}
        color="info.main"
        rows={data.steps.map(({ step, events }) => ({
          key: step,
          label: t(`signupReport.steps.step.${step}`),
          value: events,
        }))}
      />
      <UsageBars
        title={t('signupReport.sources.title')}
        scope={t('signupReport.sources.scope')}
        color="secondary.main"
        rows={data.sources.map(({ source, signedUp }) => ({
          key: source,
          label: t(`signupReport.sources.source.${source}`),
          value: signedUp,
        }))}
      />
      <UsageBars
        title={t('signupReport.channels.title')}
        scope={t('signupReport.channels.scope')}
        color="warning.main"
        rows={data.channels.map(({ channel, signedUp }) => ({
          key: channel,
          label: t(`signupReport.channels.channel.${channel}`),
          value: signedUp,
        }))}
      />
      <UsageBars
        title={t('signupReport.newAccounts.title')}
        scope={t('signupReport.newAccounts.scope')}
        color="success.main"
        rows={NEW_ACCOUNT_STEPS.map(step => ({
          key: step,
          label: t(`signupReport.newAccounts.step.${step}`),
          value: data.newAccounts[step],
        }))}
      />
    </Column>
  );
};

export default SignupUsageSection;
