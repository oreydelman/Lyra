import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import EntityPlaceholderContainer from '@/components/entities/EntityPlaceholderContainer';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';

const MonthEmptyState = () => {
  const { t, i18n } = useTranslation('transactions');
  const { selectedMonth } = useTransactionPageData();
  const isThisYear = selectedMonth.year() === new Date().getFullYear();
  const monthName = selectedMonth.toDate().toLocaleDateString(i18n.language, {
    month: 'long',
    year: isThisYear ? undefined : 'numeric',
  });

  return (
    <EntityPlaceholderContainer>
      <ReceiptLongIcon sx={{ fontSize: 48, opacity: 0.6 }} />
      <Typography variant="h6">
        {t('monthEmpty.title', { month: monthName })}
      </Typography>
      <Typography variant="body2">{t('monthEmpty.subtitle')}</Typography>
    </EntityPlaceholderContainer>
  );
};

export default MonthEmptyState;
