import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';

interface MobileTransactionsTotalProps {
  labelKey: 'typeToggle.income' | 'typeToggle.expenses';
  value: number;
  color: 'success' | 'error';
}

const MobileTransactionsTotal = ({ labelKey, value, color }: MobileTransactionsTotalProps) => {
  const { t } = useTranslation('transactions');
  const ArrowIcon = color === 'success' ? ArrowUpwardIcon : ArrowDownwardIcon;

  return (
    <Column flex={1} minWidth={0} sx={{ px: 1.5 }}>
      <Typography variant="caption" color="text.secondary" noWrap lineHeight={1.2}>
        {t(labelKey)}
      </Typography>
      <Row alignItems="center" spacing={0.5}>
        <CurrencyText
          value={value}
          color={`${color}.main`}
          variant="subtitle1"
          fontWeight={700}
          lineHeight={1.3}
        />
        <ArrowIcon color={color} sx={{ fontSize: 18 }} />
      </Row>
    </Column>
  );
};

export default MobileTransactionsTotal;
