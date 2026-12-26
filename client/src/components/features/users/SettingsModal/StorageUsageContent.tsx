import { StorageUsageDto } from '@lyra/shared';
import { LinearProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { STORAGE_SECTION } from '@/components/features/users/SettingsModal/styles';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import { formatFileSize } from '@/utils/attachments';

interface StorageUsageContentProps {
  usage?: StorageUsageDto;
}

const StorageUsageContent = ({ usage }: StorageUsageContentProps) => {
  const { t } = useTranslation('user');

  if (!usage) {
    return (
      <Typography variant="body2" color="text.secondary" p={2}>
        {t('premium.settings.storageError')}
      </Typography>
    );
  }

  const usedPercent = Math.min(100, (usage.usedBytes / usage.limitBytes) * 100);
  const usedLabel = t('premium.settings.storageHelper', {
    used: usage.usedBytes ? formatFileSize(usage.usedBytes) : '0',
    limit: formatFileSize(usage.limitBytes),
  });

  return (
    <SectionLayout {...STORAGE_SECTION} title={t('premium.settings.storageLabel')}>
      <LinearProgress variant="determinate" value={usedPercent} aria-label={usedLabel} />
      <Typography variant="body2" color="text.secondary">
        {usedLabel}
      </Typography>
    </SectionLayout>
  );
};

export default StorageUsageContent;
