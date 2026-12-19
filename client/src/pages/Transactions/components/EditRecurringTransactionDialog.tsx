import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { AppDialog, type BaseDialogProps } from '@oreydelman/myui/dialogs';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';


interface RecurringEditChoiceDialogProps extends BaseDialogProps {
  editSingleOccurrence: () => void;
  editThisAndFutureOccurrences: () => void;
}

const EditRecurringTransactionDialog = ({
  isOpen,
  closeDialog,
  editSingleOccurrence,
  editThisAndFutureOccurrences,
}: RecurringEditChoiceDialogProps) => {
  const { t } = useTranslation('transactions');

  return (
    <AppDialog isOpen={isOpen} closeDialog={closeDialog} title={t('editRecurring.title')}>
      <DialogContent>
        <Column spacing={1}>
          <Button
            variant="outlined"
            fullWidth
            onClick={() => {
              editSingleOccurrence();
              closeDialog();
            }}
          >
            <Typography variant="body2">{t('editRecurring.thisOnly')}</Typography>
          </Button>
          <Button
            variant="contained"
            fullWidth
            onClick={() => {
              editThisAndFutureOccurrences();
              closeDialog();
            }}
          >
            <Typography variant="body2">{t('editRecurring.thisAndFuture')}</Typography>
          </Button>
        </Column>
      </DialogContent>
      <DialogActions />
    </AppDialog>
  );
};

export default EditRecurringTransactionDialog;
