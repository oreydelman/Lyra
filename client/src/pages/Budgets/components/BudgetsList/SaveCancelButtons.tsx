import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getIconActionStyle } from '@/pages/Budgets/components/BudgetsList/styles';

interface SaveCancelButtonsProps {
  isSaveDisabled: boolean;
  cancel: () => void;
}

const SaveCancelButtons = ({ isSaveDisabled, cancel }: SaveCancelButtonsProps) => {
  const { t } = useTranslation('budgets');

  return (
    <Row>
      <IconButton
        type="submit"
        color="primary"
        aria-label={t('dialog.save')}
        disabled={isSaveDisabled}
        sx={getIconActionStyle()}
      >
        <CheckIcon fontSize="small" />
      </IconButton>
      <IconButton aria-label={t('dialog.cancel')} onClick={cancel} sx={getIconActionStyle()}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </Row>
  );
};

export default SaveCancelButtons;
