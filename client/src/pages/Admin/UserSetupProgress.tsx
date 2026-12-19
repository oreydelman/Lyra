import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { AdminUserDto, AdminUserSummaryDto } from '@/types/Admin';

import UserSetupStep from './UserSetupStep';

interface UserSetupProgressProps {
  user: AdminUserDto;
  summary: AdminUserSummaryDto | undefined;
}

const UserSetupProgress = ({ user, summary }: UserSetupProgressProps) => {
  const { t } = useTranslation('admin');

  const steps = [
    { key: 'signedUp', isDone: true },
    { key: 'onboarded', isDone: user.hasCompletedOnboarding },
    { key: 'firstTransaction', isDone: user.totalTransactions > 0 },
    { key: 'recurring', isDone: (summary?.recurring ?? 0) > 0 },
    { key: 'goal', isDone: (summary?.goals ?? 0) > 0 },
  ];

  const hasFinishedSetup = steps.every(step => step.isDone);

  if (hasFinishedSetup) {
    return (
      <Row
        spacing={1}
        alignItems="center"
        sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}
      >
        <CheckCircleIcon sx={{ fontSize: 20, color: 'success.main' }} />
        <Typography variant="body2" fontWeight={600}>
          {t('userPreview.setupComplete')}
        </Typography>
      </Row>
    );
  }

  return (
    <Column
      spacing={1.5}
      sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}
    >
      <Typography variant="caption" color="text.secondary">
        {t('userPreview.setupProgress')}
      </Typography>
      <Row alignItems="flex-start">
        {steps.map(step => (
          <UserSetupStep
            key={step.key}
            label={t(`userPreview.steps.${step.key}`)}
            isDone={step.isDone}
          />
        ))}
      </Row>
    </Column>
  );
};

export default UserSetupProgress;
