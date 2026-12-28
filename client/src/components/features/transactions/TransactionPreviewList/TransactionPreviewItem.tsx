import { useTranslation } from 'react-i18next';

import { PREVIEW_ROW } from '@/components/features/transactions/TransactionPreviewList/styles';
import TransactionSubtitle from '@/components/features/transactions/TransactionSubtitle';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { TransactionDto } from '@/types/Transaction';
import { getAccountDisplayName } from '@/utils/entities/account';

const TransactionPreviewItem = ({ tx }: { tx: TransactionDto }) => {
  const { t } = useTranslation('accounts');
  const isTransfer = tx.type === 'Transfer';
  const title = isTransfer
    ? `${getAccountDisplayName(tx.fromAccount, t)} ↔ ${getAccountDisplayName(tx.toAccount, t)}`
    : tx.name || '—';

  return (
    <ListRowLayout
      {...PREVIEW_ROW}
      title={title}
      value={
        <CurrencyText
          variant="inherit"
          value={tx.type === 'Expense' ? -tx.amount : tx.amount}
          hasSign={!isTransfer}
          hasColor={!isTransfer}
        />
      }
    >
      <TransactionSubtitle transaction={tx} />
    </ListRowLayout>
  );
};

export default TransactionPreviewItem;
