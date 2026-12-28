import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { Link, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getTitleStyle } from './styles';

interface DoneContentProps {
  rowCount: number;
  fileName: string;
  onPick: () => void;
}

const DoneContent = ({ rowCount, fileName, onPick }: DoneContentProps) => {
  const { t } = useTranslation('transactions');

  return (
    <>
      <CheckCircleOutlineIcon color="success" sx={{ fontSize: 76 }} />
      <Typography component="h2" sx={getTitleStyle()}>
        {t('importWizard.upload.rowCount', { count: rowCount })}
      </Typography>
      <Row spacing={2} alignItems="center" justifyContent="center" maxWidth="100%">
        <Typography color="text.secondary" dir="auto" noWrap minWidth={0}>
          {fileName}
        </Typography>
        <Link component="button" type="button" onClick={onPick} fontWeight={600} flexShrink={0}>
          {t('importWizard.upload.replace')}
        </Link>
      </Row>
    </>
  );
};

export default DoneContent;
