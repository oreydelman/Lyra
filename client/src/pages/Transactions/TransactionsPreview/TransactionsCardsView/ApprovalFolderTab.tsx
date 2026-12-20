import { ButtonBase, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useOpenTransactionApproval } from '@/components/features/bills/useOpenTransactionApproval';
import { getApprovalFolderTabStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import { TransactionDto } from '@/types/Transaction';

interface ApprovalFolderTabProps {
  nextToApprove: TransactionDto;
}

const ApprovalFolderTab = ({ nextToApprove }: ApprovalFolderTabProps) => {
  const { t } = useTranslation('bills');
  const openTransactionApproval = useOpenTransactionApproval();

  return (
    <ButtonBase
      onClick={() => openTransactionApproval(nextToApprove)}
      sx={getApprovalFolderTabStyle()}
    >
      <Typography variant="caption" fontWeight={700} color="inherit">
        {t('awaitingChip')}
      </Typography>
    </ButtonBase>
  );
};

export default ApprovalFolderTab;
