import { StorageUsageDto } from '@lyra/shared';
import { LinearProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import { formatFileSize } from '@/utils/attachments';

interface StorageUsageContentProps {
  usage?: StorageUsageDto;
}

const StorageUsageContent = ({ usage }: StorageUsageContentProps) => {
  const { t } = useTranslation('user');

  if (!usage) {
    return (
      <Typography variant="body2" color="text.secondary">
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
    <Column spacing={0.75} py={1}>
      <Typography>{t('premium.settings.storageLabel')}</Typography>
      <LinearProgress variant="determinate" value={usedPercent} aria-label={usedLabel} />
      <Typography variant="body2" color="text.secondary">
        {usedLabel}
      </Typography>
    </Column>
  );
};

export default StorageUsageContent;
