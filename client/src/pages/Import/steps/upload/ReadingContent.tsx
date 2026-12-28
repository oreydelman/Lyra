import { LinearProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import FileTiles from './FileTiles';
import { getReadingBarStyle, getTitleStyle } from './styles';

interface ReadingContentProps {
  fileName: string;
}

const ReadingContent = ({ fileName }: ReadingContentProps) => {
  const { t } = useTranslation('transactions');

  return (
    <>
      <FileTiles />
      <Typography component="h2" sx={getTitleStyle()}>
        {t('importWizard.upload.reading')}
      </Typography>
      <Typography color="text.secondary" dir="auto" noWrap maxWidth="100%">
        {fileName}
      </Typography>
      <LinearProgress sx={getReadingBarStyle()} aria-label={t('importWizard.upload.reading')} />
    </>
  );
};

export default ReadingContent;
