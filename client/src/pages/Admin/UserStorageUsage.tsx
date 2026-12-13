import { PREMIUM_STORAGE_LIMIT_BYTES } from '@lyra/shared';
import { LinearProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import { formatFileSize } from '@/utils/attachments';

interface UserStorageUsageProps {
  usedBytes: number;
}

const UserStorageUsage = ({ usedBytes }: UserStorageUsageProps) => {
  const { t } = useTranslation('admin');
  const usedPercent = Math.min(100, (usedBytes / PREMIUM_STORAGE_LIMIT_BYTES) * 100);
  const label = t('userPreview.storageUsed', {
    used: usedBytes ? formatFileSize(usedBytes) : '0',
    limit: formatFileSize(PREMIUM_STORAGE_LIMIT_BYTES),
  });

  return (
    <Column spacing={0.75}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <LinearProgress variant="determinate" value={usedPercent} aria-label={label} />
    </Column>
  );
};

export default UserStorageUsage;
