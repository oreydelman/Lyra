import CreditCardOffOutlinedIcon from '@mui/icons-material/CreditCardOffOutlined';
import { Button, DialogActions, DialogContent } from '@mui/material';
import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

interface NoCardStepProps {
  closeDialog: () => void;
}

const NoCardStep = ({ closeDialog }: NoCardStepProps) => {
  const { t } = useTranslation('reconcile');

  return (
    <>
      <DialogContent>
        <EmptyState
          variant="inline"
          icon={CreditCardOffOutlinedIcon}
          title={t('noCard.title')}
          description={t('noCard.body')}
        />
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={closeDialog}>
          {t('noCard.close')}
        </Button>
      </DialogActions>
    </>
  );
};

export default NoCardStep;
