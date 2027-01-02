import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { AppDialog, type BaseDialogProps } from '@oreydelman/myui/dialogs';
import { useTranslation } from 'react-i18next';

import { useDeleteInvestmentPurchase } from '@/hooks/entities/useInvestmentMutations';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { InvestmentPurchaseDto } from '@/types/Investment';

interface DeletePurchaseDialogProps extends BaseDialogProps {
  purchase: InvestmentPurchaseDto;
  onDeleted: () => void;
}

const DeletePurchaseDialog = ({
  isOpen,
  closeDialog,
  purchase,
  onDeleted,
}: DeletePurchaseDialogProps) => {
  const { t } = useTranslation('investments');
  const { t: tCommon } = useTranslation('common');
  const { alertSuccess, alertError } = useSnackbar();
  const deletePurchase = useDeleteInvestmentPurchase();

  const confirmDelete = async () => {
    try {
      await deletePurchase.mutateAsync(purchase.id);
      alertSuccess(t('toast.deleted'), { detail: purchase.displayName });
      onDeleted();
    } catch {
      alertError(t('errors.deleteFailed'));
    }
  };

  return (
    <AppDialog isOpen={isOpen} closeDialog={closeDialog} title={t('delete.title')} forceDialog>
      <DialogContent sx={{ pt: 1 }}>
        <Typography>{t('delete.body')}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeDialog} variant="outlined">
          {tCommon('buttons.cancel')}
        </Button>
        <Button
          onClick={confirmDelete}
          variant="contained"
          color="error"
          disabled={deletePurchase.isPending}
        >
          {tCommon('buttons.delete')}
        </Button>
      </DialogActions>
    </AppDialog>
  );
};

export default DeletePurchaseDialog;
