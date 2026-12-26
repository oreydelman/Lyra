import { useTranslation } from 'react-i18next';

import SettingsGroup from '@/components/features/users/SettingsModal/SettingsGroup';
import StorageUsageContent from '@/components/features/users/SettingsModal/StorageUsageContent';
import StorageUsageSkeleton from '@/components/features/users/SettingsModal/StorageUsageSkeleton';
import { useStorageUsage } from '@/hooks/entities/useStorageUsage';

const PremiumSettingsGroup = () => {
  const { t } = useTranslation('user');
  const { data, isLoading } = useStorageUsage();

  return (
    <SettingsGroup title={t('premium.settings.title')}>
      {isLoading ? <StorageUsageSkeleton /> : <StorageUsageContent usage={data} />}
    </SettingsGroup>
  );
};

export default PremiumSettingsGroup;
