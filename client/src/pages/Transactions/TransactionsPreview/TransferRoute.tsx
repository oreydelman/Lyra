import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Typography, useTheme } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';


interface TransferRouteProps {
  from: string;
  to: string;
}

const TransferRoute = ({ from, to }: TransferRouteProps) => {
  const { t } = useTranslation('transactions');
  const theme = useTheme();
  // The RTL style plugin does not mirror icons, so the arrow is picked by direction.
  const ArrowIcon = theme.direction === 'rtl' ? ArrowBackIcon : ArrowForwardIcon;
  const label = t('transfer.route', { from, to });

  return (
    <Row
      alignItems="center"
      title={label}
      aria-label={label}
      sx={{ minWidth: 0, maxWidth: '100%', gap: 0.5, color: 'info.main' }}
    >
      <Typography variant="caption" noWrap>
        {from}
      </Typography>
      <ArrowIcon sx={{ fontSize: 14, flexShrink: 0 }} />
      <Typography variant="caption" noWrap>
        {to}
      </Typography>
    </Row>
  );
};

export default TransferRoute;
