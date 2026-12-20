import { Chip } from '@mui/material';
import { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useOpenTransactionApproval } from '@/components/features/bills/useOpenTransactionApproval';
import { TransactionDto } from '@/types/Transaction';

interface AwaitingApprovalChipProps {
  transaction: TransactionDto;
}

const AwaitingApprovalChip = ({ transaction }: AwaitingApprovalChipProps) => {
  const { t } = useTranslation('bills');
  const openTransactionApproval = useOpenTransactionApproval();

  const approveFromRow = (event: MouseEvent) => {
    event.stopPropagation();
    openTransactionApproval(transaction);
  };

  return (
    <Chip
      label={t('awaitingChip')}
      size="small"
      color="warning"
      onClick={approveFromRow}
      sx={{
        fontSize: '0.7rem',
        height: 22,
        flexShrink: 0,
        // Extends the touch target to 44px tall without growing the chip.
        position: 'relative',
        '&::after': { content: '""', position: 'absolute', inset: '-11px 0' },
      }}
    />
  );
};

export default AwaitingApprovalChip;
