import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import FieldSkeleton from '@/components/shared/ui/FieldSkeleton';

import BalanceStepLayout from './BalanceStepLayout';
import { getBalanceInputStyle } from './styles';

const OnboardingSkeleton = () => {
  const { t } = useTranslation('user');

  return (
    <Column flex={1} minHeight={0} aria-busy="true" aria-label={t('onboarding.loading')}>
      <BalanceStepLayout
        field={<FieldSkeleton slotProps={{ input: { sx: getBalanceInputStyle() } }} />}
      />
    </Column>
  );
};

export default OnboardingSkeleton;
