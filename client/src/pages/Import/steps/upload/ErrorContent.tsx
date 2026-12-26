import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { ImportProblem } from '@/pages/Import/utils/importProblem';

import { getPickButtonStyle, getTitleStyle } from './styles';

interface ErrorContentProps {
  problem: ImportProblem;
  onPick: () => void;
}

const ErrorContent = ({ problem, onPick }: ErrorContentProps) => {
  const { t } = useTranslation('transactions');

  return (
    <>
      <ErrorOutlineIcon color="error" sx={{ fontSize: 64 }} />
      <Typography component="h2" sx={getTitleStyle()}>
        {t(`importWizard.problem.${problem}.title`)}
      </Typography>
      <Typography color="text.secondary" maxWidth={440}>
        {t(`importWizard.problem.${problem}.tip`)}
      </Typography>
      <Button variant="contained" onClick={onPick} sx={getPickButtonStyle()}>
        {t('importWizard.upload.browseAnother')}
      </Button>
    </>
  );
};

export default ErrorContent;
