import { Button, CircularProgress, DialogActions } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface CreateTransactionActionsProps {
  isSaving: boolean;
  isDisabled: boolean;
  onCancel: () => void;
  onAddAnother: () => void;
}

// The phone sheet stretches every button and doubles the filled one, which leaves no room for three.
const EQUAL_WIDTH = {
  '&&&&': {
    flex: { xs: 1, md: '0 0 auto' },
    minWidth: { md: 144 },
    px: { xs: 1, md: 2 },
    whiteSpace: 'nowrap',
  },
};
const OWN_WIDTH = { '&&&&': { flex: '0 0 auto', px: 2 } };

const CreateTransactionActions = ({
  isSaving,
  isDisabled,
  onCancel,
  onAddAnother,
}: CreateTransactionActionsProps) => {
  const { t } = useTranslation('transactions');
  const { t: tCommon } = useTranslation('common');

  return (
    <DialogActions>
      <Button onClick={onCancel} disabled={isSaving} sx={OWN_WIDTH}>
        {tCommon('buttons.cancel')}
      </Button>
      <Button
        variant="outlined"
        onClick={onAddAnother}
        disabled={isSaving || isDisabled}
        sx={EQUAL_WIDTH}
      >
        {t('actions.createAndAddAnother')}
      </Button>
      <Button
        type="submit"
        variant="contained"
        disabled={isSaving || isDisabled}
        startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
        sx={EQUAL_WIDTH}
      >
        {tCommon('buttons.create')}
      </Button>
    </DialogActions>
  );
};

export default CreateTransactionActions;
