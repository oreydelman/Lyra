import { Button, Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';

const BalanceCheckPromptSkeleton = () => {
  const { t } = useTranslation('reconcile');

  return (
    <Skeleton variant="rounded" sx={{ flexShrink: 0 }}>
      <Button size="small" sx={{ whiteSpace: 'nowrap' }}>
        {t('entry.prompt')}
      </Button>
    </Skeleton>
  );
};

export default BalanceCheckPromptSkeleton;
