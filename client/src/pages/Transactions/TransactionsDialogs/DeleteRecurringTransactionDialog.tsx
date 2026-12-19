import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { AppDialog, type BaseDialogProps } from '@oreydelman/myui/dialogs';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';


interface RecurringDeleteChoiceDialogProps extends BaseDialogProps {
  hasAttachments?: boolean;
  deleteSingleOccurrence: () => void;
  deleteThisAndFutureOccurrences: () => void;
}

const DeleteRecurringTransactionDialog = ({
  isOpen,
  closeDialog,
  hasAttachments = false,
  deleteSingleOccurrence,
  deleteThisAndFutureOccurrences,
}: RecurringDeleteChoiceDialogProps) => {
  const { t } = useTranslation('transactions');

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('deleteRecurring.title')}
      titleIcon={WarningAmberRoundedIcon}
      forceDialog
    >
      <DialogContent>
        <Column spacing={1.5}>
          <Typography variant="body2" color="text.secondary">
            {t('deleteRecurring.warning')}
            {hasAttachments && ` ${t('deleteRecurring.filesNote')}`}
          </Typography>
          <Button
            variant="outlined"
            fullWidth
            onClick={() => {
              deleteSingleOccurrence();
              closeDialog();
            }}
          >
            {t('deleteRecurring.thisOnly')}
          </Button>
          <Button
            variant="contained"
            color="error"
            fullWidth
            onClick={() => {
              deleteThisAndFutureOccurrences();
              closeDialog();
            }}
          >
            {t('deleteRecurring.thisAndFuture')}
          </Button>
        </Column>
      </DialogContent>
      <DialogActions />
    </AppDialog>
  );
};

export default DeleteRecurringTransactionDialog;
