import CategoryIcon from '@mui/icons-material/Category';
import { ButtonBase } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import TransactionSubtitle from '@/components/features/transactions/TransactionSubtitle';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { categoryIconMap } from '@/constants/categoryIconMap';
import { FIT_ROW_ATTRIBUTE } from '@/hooks/common/useFittingRowCount';
import { getRecentIconStyle, getRecentRowStyle } from '@/pages/Overview/RecentTransactions/styles';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { getTransactionAmountColor } from '@/utils/entities/transaction';

interface RecentTransactionRowProps {
  transaction: ExpandedTransactionDto;
  onSelect: (transaction: ExpandedTransactionDto) => void;
}

const RecentTransactionRow = ({ transaction, onSelect }: RecentTransactionRowProps) => {
  const { t } = useTranslation('overview');
  const IconComponent =
    (transaction.category?.icon && categoryIconMap[transaction.category.icon]) || CategoryIcon;
  const title =
    transaction.type === 'Transfer' ? t('recentTransactions.transfer') : transaction.name;

  return (
    <ButtonBase
      {...{ [FIT_ROW_ATTRIBUTE]: true }}
      onClick={() => onSelect(transaction)}
      sx={{
        ...getRecentRowStyle(),
        textAlign: 'start',
        '&:hover': { backgroundColor: 'action.hover' },
      }}
    >
      <ListRowLayout
        width="100%"
        icon={
          <Column alignItems="center" justifyContent="center" sx={getRecentIconStyle()}>
            <IconComponent sx={{ color: transaction.category?.color }} />
          </Column>
        }
        title={title}
        subtitle={<TransactionSubtitle transaction={transaction} />}
        value={
          <CurrencyText
            variant="inherit"
            value={transaction.amount}
            color={getTransactionAmountColor(transaction)}
          />
        }
      />
    </ButtonBase>
  );
};

export default RecentTransactionRow;
