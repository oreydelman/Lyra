import { Skeleton } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';

const OnboardingSkeleton = () => {
  const { t } = useTranslation('user');

  return (
    <Column spacing={2} aria-busy="true" aria-label={t('onboarding.loading')}>
      <Skeleton height={32} width="80%" />
      <Skeleton height={20} width="95%" />
      <Skeleton height={56} />
      <Skeleton height={44} radius="pill" />
    </Column>
  );
};

export default OnboardingSkeleton;
