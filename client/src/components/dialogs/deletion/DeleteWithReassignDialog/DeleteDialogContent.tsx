import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import Typography from '@mui/material/Typography';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { useTranslation } from 'react-i18next';

import DeleteDialogContentSkeleton from '@/components/dialogs/deletion/DeleteWithReassignDialog/DeleteDialogContentSkeleton';
import TransactionPreviewList from '@/components/features/transactions/TransactionPreviewList';
import { useOpen } from '@/hooks/common/useOpen';
import { TransactionDto } from '@/types/Transaction';

interface DeleteDialogContentProps {
  isLoadingPreview: boolean;
  transactions: TransactionDto[];
  extraCount: number;
  hasTransactions: boolean;
  showAutoMove: boolean;
  showTransferRemovalHint: boolean;
  showDropdown: boolean;
  replacementOptions: { id: string; label: string }[];
  selectedReplacementId: string;
  onReplacementChange: (id: string) => void;
}

const DeleteDialogContent = ({
  isLoadingPreview,
  transactions,
  extraCount,
  hasTransactions,
  showAutoMove,
  showTransferRemovalHint,
  showDropdown,
  replacementOptions,
  selectedReplacementId,
  onReplacementChange,
}: DeleteDialogContentProps) => {
  const { t } = useTranslation(['common']);
  const [isListOpen, openList, closeList] = useOpen();

  useBackLayer(isListOpen, closeList);

  if (isLoadingPreview) {
    return (
      <DeleteDialogContentSkeleton
        hasTransferRemovalHint={showTransferRemovalHint}
        replacementCount={replacementOptions.length}
      />
    );
  }

  if (!hasTransactions) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('deleteDialog.noTransactions')}
      </Typography>
    );
  }

  return (
    <>
      <Typography variant="body2" color="text.secondary">
        {t('deleteDialog.transactionsPreview')}
      </Typography>
      <TransactionPreviewList transactions={transactions} extraCount={extraCount} />
      {showAutoMove && (
        <Typography variant="body2" color="text.secondary">
          {t('deleteDialog.transactionsWillBeMovedTo', { name: replacementOptions[0].label })}
        </Typography>
      )}
      {showTransferRemovalHint && (
        <Typography variant="caption" color="text.secondary">
          {t('deleteDialog.transfersBetweenRemoved')}
        </Typography>
      )}
      {showDropdown && (
        <FormControl fullWidth size="small">
          <InputLabel>{t('deleteDialog.moveTransactionsTo')}</InputLabel>
          <Select
            open={isListOpen}
            onOpen={openList}
            onClose={closeList}
            value={selectedReplacementId}
            onChange={e => onReplacementChange(e.target.value)}
            label={t('deleteDialog.moveTransactionsTo')}
          >
            {replacementOptions.map(opt => (
              <MenuItem key={opt.id} value={opt.id}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
    </>
  );
};

export default DeleteDialogContent;
