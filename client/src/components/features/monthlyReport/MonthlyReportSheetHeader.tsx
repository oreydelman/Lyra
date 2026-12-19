import CloseIcon from '@mui/icons-material/Close';
import { IconButton, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';


interface MonthlyReportSheetHeaderProps {
  title: string;
  closeSheet: () => void;
}

// The bottom sheet variant of AppDialog has no title bar of its own.
const MonthlyReportSheetHeader = ({ title, closeSheet }: MonthlyReportSheetHeaderProps) => {
  const { t } = useTranslation('common');

  return (
    <Row alignItems="center" justifyContent="space-between" spacing={1} pb={1}>
      <Typography variant="h6" fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
      <IconButton onClick={closeSheet} aria-label={t('buttons.close')} edge="end" sx={{ p: 1.25 }}>
        <CloseIcon />
      </IconButton>
    </Row>
  );
};

export default MonthlyReportSheetHeader;
