import { useTranslation } from 'react-i18next';

import CategoryPill from '@/components/features/categories/CategoryPill';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import GhostRowActions from '@/pages/Transactions/TransactionsPreview/GhostRowActions';
import { TRANSACTION_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import TransactionCategoryIcon from '@/pages/Transactions/TransactionsPreview/TransactionCategoryIcon';
import {
  CATEGORY_CELL_PILL,
  getRowStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
import TransactionRowLayout, {
  ROW_AMOUNT_TEXT,
} from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionRowLayout';
import { useGhostRow } from '@/pages/Transactions/TransactionsPreview/useGhostRow';
import type { GhostContributionDto } from '@/types/Goal';

interface GhostTransactionRowProps {
  ghost: GhostContributionDto;
  hasMultipleAccounts: boolean;
  onLogContribution: (ghost: GhostContributionDto) => void;
  onOpenDialog: (ghost: GhostContributionDto) => void;
}

// Looks like the transaction it will become. The gray amount says no money has moved yet.
const GhostTransactionRow = ({
  ghost,
  hasMultipleAccounts,
  onLogContribution,
  onOpenDialog,
}: GhostTransactionRowProps) => {
  const { t } = useTranslation('goals');
  const { Icon, iconName, color, note, amount } = useGhostRow(ghost);
  const title = t('ghosts.txName', { name: ghost.goalName });

  return (
    <TransactionRowLayout
      onClick={() => onOpenDialog(ghost)}
      sx={getRowStyle(false, false, false)}
      details={
        <ListRowLayout
          {...TRANSACTION_ROW}
          titleProps={{ ...TRANSACTION_ROW.titleProps, title }}
          icon={<TransactionCategoryIcon Icon={Icon} color={color} />}
          title={title}
          subtitle={note}
        />
      }
      amount={
        <CurrencyText
          {...ROW_AMOUNT_TEXT}
          value={amount}
          color="text.secondary"
          sx={{ whiteSpace: 'nowrap' }}
        />
      }
      category={
        <CategoryPill
          {...CATEGORY_CELL_PILL}
          name={ghost.goalName}
          color={color}
          icon={iconName}
        />
      }
      hasAccountColumn={hasMultipleAccounts}
      actions={<GhostRowActions ghost={ghost} onLogContribution={onLogContribution} />}
    />
  );
};

export default GhostTransactionRow;
