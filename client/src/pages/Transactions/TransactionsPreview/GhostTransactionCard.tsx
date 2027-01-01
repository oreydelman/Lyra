import { Paper } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import GhostRowActions from '@/pages/Transactions/TransactionsPreview/GhostRowActions';
import { GHOST_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import TransactionCategoryIcon from '@/pages/Transactions/TransactionsPreview/TransactionCategoryIcon';
import { getCardStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import { useGhostRow } from '@/pages/Transactions/TransactionsPreview/useGhostRow';
import type { GhostContributionDto } from '@/types/Goal';

interface GhostTransactionCardProps {
  ghost: GhostContributionDto;
  onLogContribution: (ghost: GhostContributionDto) => void;
  onOpenDialog: (ghost: GhostContributionDto) => void;
}

const GhostTransactionCard = ({
  ghost,
  onLogContribution,
  onOpenDialog,
}: GhostTransactionCardProps) => {
  const { t } = useTranslation('goals');
  const { Icon, color, amount } = useGhostRow(ghost);

  return (
    <Column className="transaction-card">
      <Paper onClick={() => onOpenDialog(ghost)} sx={getCardStyle(false, false)}>
        <ListRowLayout
          {...GHOST_ROW}
          flex={1}
          minWidth={0}
          icon={<TransactionCategoryIcon Icon={Icon} color={color} isGhost />}
          title={ghost.goalName}
          subtitle={
            <>
              <CurrencyText variant="inherit" fontWeight={700} value={amount} />
              {` · ${t('ghosts.dueEndOfMonth')}`}
            </>
          }
          endAction={
            <GhostRowActions ghost={ghost} onLogContribution={onLogContribution} edge="end" />
          }
        />
      </Paper>
    </Column>
  );
};

export default GhostTransactionCard;
