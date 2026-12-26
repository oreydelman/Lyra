import { Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { STORAGE_SECTION } from '@/components/features/users/SettingsModal/styles';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import SkeletonText from '@/components/shared/ui/SkeletonText';

// The height of MUI's LinearProgress.
const BAR_HEIGHT = 4;

const StorageUsageSkeleton = () => {
  const { t } = useTranslation('user');

  return (
    <SectionLayout {...STORAGE_SECTION} title={t('premium.settings.storageLabel')}>
      <Skeleton variant="rectangular" height={BAR_HEIGHT} />
      <SkeletonText variant="body2" width={160} />
    </SectionLayout>
  );
};

export default StorageUsageSkeleton;
