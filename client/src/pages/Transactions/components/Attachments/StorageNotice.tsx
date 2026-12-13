import { STORAGE_WARNING_RATIO } from '@lyra/shared';
import { Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useStorageUsage } from '@/hooks/entities/useStorageUsage';
import { formatFileSize } from '@/utils/attachments';

const StorageNotice = () => {
  const { t } = useTranslation('transactions');
  const { data } = useStorageUsage();

  if (!data || data.usedBytes < data.limitBytes * STORAGE_WARNING_RATIO) {
    return null;
  }

  if (data.usedBytes >= data.limitBytes) {
    return <Alert severity="warning">{t('attachments.errors.storageFull')}</Alert>;
  }

  return (
    <Alert severity="info">
      {t('attachments.errors.storageAlmostFull', {
        used: formatFileSize(data.usedBytes),
        limit: formatFileSize(data.limitBytes),
      })}
    </Alert>
  );
};

export default StorageNotice;
