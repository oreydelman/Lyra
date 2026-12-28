import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import StatLayout from '@/components/shared/ui/StatLayout';
import { MOBILE_TOTAL_ARROW_SIZE, MOBILE_TOTAL_STAT } from '@/pages/Transactions/components/styles';

interface MobileTransactionsTotalProps {
  labelKey: 'typeToggle.income' | 'typeToggle.expenses';
  value: number;
  color: 'success' | 'error';
}

const MobileTransactionsTotal = ({ labelKey, value, color }: MobileTransactionsTotalProps) => {
  const { t } = useTranslation('transactions');
  const ArrowIcon = color === 'success' ? ArrowUpwardIcon : ArrowDownwardIcon;

  return (
    <StatLayout
      {...MOBILE_TOTAL_STAT}
      label={t(labelKey)}
      value={<CurrencyText value={value} variant="inherit" color={`${color}.main`} />}
      valueAction={<ArrowIcon color={color} sx={{ fontSize: MOBILE_TOTAL_ARROW_SIZE }} />}
    />
  );
};

export default MobileTransactionsTotal;
