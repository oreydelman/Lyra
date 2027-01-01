import { useBackLayer } from '@oreydelman/myui/hooks';
import { Column } from '@oreydelman/myui/layout';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useAuth } from '@/providers/AuthProvider';
import { UserDto } from '@/types/User';

import BalanceStepContent from './BalanceStepContent';
import BillingDayContent from './BillingDayContent';
import OnboardingLoadError from './OnboardingLoadError';
import OnboardingSkeleton from './OnboardingSkeleton';
import OnboardingStepBar from './OnboardingStepBar';
import OnboardingTopBar from './OnboardingTopBar';

interface CompleteOnboardingPayload {
  hasCompletedOnboarding: true;
  billingDay?: number;
}

interface OnboardingShellProps {
  onDone?: () => void;
}

type Step = 'balance' | 'billingDay';

const OnboardingShell = ({ onDone }: OnboardingShellProps) => {
  const { t } = useTranslation('user');
  const { user, updateUser } = useAuth();
  const { primaryAccount, isLoading, isError, isFetching, refetch } = useAccounts();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<Step>('balance');
  const [hasFinishError, setHasFinishError] = useState(false);

  const completeOnboarding = useApiMutation<UserDto, CompleteOnboardingPayload>({
    method: 'patch',
    url: API_ROUTES.USERS_ME,
  });

  const finishOnboarding = (selectedDay: number) => {
    const payload: CompleteOnboardingPayload = { hasCompletedOnboarding: true };

    if (selectedDay !== 1) {
      payload.billingDay = selectedDay;
    }

    setHasFinishError(false);

    // Onboarding counts as done only once the server saved it; a failed save offers a retry instead.
    completeOnboarding.mutate(payload, {
      onSuccess: updatedUser => {
        updateUser(updatedUser ?? { ...user!, hasCompletedOnboarding: true });
        queryClient.invalidateQueries({ queryKey: queryKeys.user() });
        queryClient.invalidateQueries({ queryKey: queryKeys.paymentMethods() });
        queryClient.invalidateQueries({ queryKey: queryKeys.accounts() });
        onDone?.();
      },
      onError: () => setHasFinishError(true),
    });
  };

  const advanceFromBalance = () => {
    setStep('billingDay');
  };

  const returnToBalance = () => setStep('balance');

  useBackLayer(step === 'billingDay', returnToBalance);

  const renderBalanceStep = () => {
    if (isLoading) {
      return <OnboardingSkeleton />;
    }

    if (isError || !primaryAccount) {
      return (
        <OnboardingLoadError
          onRetry={() => void refetch()}
          onSkip={advanceFromBalance}
          isRetrying={isFetching}
        />
      );
    }

    return <BalanceStepContent accountId={primaryAccount._id} onComplete={advanceFromBalance} />;
  };

  return (
    <Column sx={{ width: '100%', height: '100%', minHeight: 0 }}>
      <OnboardingTopBar onBack={step === 'billingDay' ? returnToBalance : undefined} />
      <OnboardingStepBar activeStep={step === 'balance' ? 0 : 1} />

      {step === 'balance' ? (
        renderBalanceStep()
      ) : (
        <BillingDayContent
          onNext={finishOnboarding}
          isSubmitting={completeOnboarding.isPending}
          errorMessage={hasFinishError ? t('onboarding.saveError') : undefined}
        />
      )}
    </Column>
  );
};

export default OnboardingShell;
