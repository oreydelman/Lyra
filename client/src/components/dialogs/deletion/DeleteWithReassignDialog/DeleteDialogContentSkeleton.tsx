import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import TransactionPreviewListSkeleton from '@/components/features/transactions/TransactionPreviewList/TransactionPreviewListSkeleton';
import FieldSkeleton from '@/components/shared/ui/FieldSkeleton';
import SkeletonText from '@/components/shared/ui/SkeletonText';

const ROW_COUNT = 5;

interface DeleteDialogContentSkeletonProps {
  hasTransferRemovalHint: boolean;
  replacementCount: number;
}

// Laid out for an item with transactions to move, the usual case.
const DeleteDialogContentSkeleton = ({
  hasTransferRemovalHint,
  replacementCount,
}: DeleteDialogContentSkeletonProps) => {
  const { t } = useTranslation('common');

  return (
    <>
      <Typography variant="body2" color="text.secondary">
        {t('deleteDialog.transactionsPreview')}
      </Typography>
      <TransactionPreviewListSkeleton rowCount={ROW_COUNT} hasMore />
      {replacementCount === 1 && <SkeletonText variant="body2" width={200} />}
      {hasTransferRemovalHint && <SkeletonText variant="caption" width={232} />}
      {replacementCount > 1 && <FieldSkeleton size="small" />}
    </>
  );
};

export default DeleteDialogContentSkeleton;
