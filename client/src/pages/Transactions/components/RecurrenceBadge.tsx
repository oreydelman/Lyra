import { Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';

import InstallmentBadge from '@/components/features/transactions/InstallmentBadge';
import { TransactionDto } from '@/types/Transaction';

interface RecurrenceBadgeProps {
  transaction: TransactionDto;
}

const RecurrenceBadge = ({ transaction }: RecurrenceBadgeProps) => {
  const { t } = useTranslation('transactions');

  if (transaction.installment) {
    return <InstallmentBadge installment={transaction.installment} />;
  }

  return (
    transaction.frequency && (
      <Chip
        label={t(`recurrence.${transaction.frequency.toLowerCase()}`)}
        size="small"
        variant="outlined"
        color="primary"
        sx={{ fontSize: '0.65rem', height: 18, flexShrink: 0 }}
      />
    )
  );
};

export default RecurrenceBadge;
