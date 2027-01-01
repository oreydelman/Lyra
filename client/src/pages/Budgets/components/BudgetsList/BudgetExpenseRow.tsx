import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { getExpenseDateStyle } from '@/pages/Budgets/components/BudgetsList/styles';
import { TransactionDto } from '@/types/Transaction';

interface BudgetExpenseRowProps {
  transaction: TransactionDto;
}

const BudgetExpenseRow = ({ transaction }: BudgetExpenseRowProps) => (
  <Row alignItems="center" spacing={1.5} minHeight={36}>
    <Typography variant="body2" color="text.secondary" sx={getExpenseDateStyle()}>
      {dayjs(transaction.date).format('DD/MM')}
    </Typography>
    <Typography variant="body2" flex={1} minWidth={0}>
      {transaction.name || '—'}
    </Typography>
    <CurrencyText variant="body2" fontWeight={500} value={transaction.amount} />
  </Row>
);

export default BudgetExpenseRow;
