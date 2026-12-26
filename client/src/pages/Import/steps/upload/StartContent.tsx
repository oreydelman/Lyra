import { Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

import FileTiles from './FileTiles';
import { getPickButtonStyle, getTitleStyle } from './styles';

interface StartContentProps {
  isDragging: boolean;
  onPick: () => void;
}

const StartContent = ({ isDragging, onPick }: StartContentProps) => {
  const { t } = useTranslation('transactions');
  const isSmallScreen = useIsSmallScreen();

  return (
    <>
      <FileTiles isLifted={isDragging} />
      {(isDragging || !isSmallScreen) && (
        <Typography component="h2" sx={getTitleStyle()}>
          {t(`importWizard.upload.${isDragging ? 'dropzoneActive' : 'dropzone'}`)}
        </Typography>
      )}
      {!isDragging && (
        <Button variant="contained" onClick={onPick} sx={getPickButtonStyle()}>
          {t('importWizard.upload.browse')}
        </Button>
      )}
    </>
  );
};

export default StartContent;
