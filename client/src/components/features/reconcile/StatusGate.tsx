import { ReconcileStatus } from '@lyra/shared';
import { DialogContent } from '@mui/material';
import { ErrorState } from '@oreydelman/myui/ui';
import { ReactNode } from 'react';

import ConfirmBalanceSkeleton from '@/components/features/reconcile/steps/ConfirmBalanceSkeleton';
import { useReconcileStatus } from '@/hooks/reconcile/useReconcileStatus';
import { AccountDto } from '@/types/Account';

interface StatusGateProps {
  account: AccountDto;
  children: (status: ReconcileStatus) => ReactNode;
}

const StatusGate = ({ account, children }: StatusGateProps) => {
  const { data: status, isError, refetch } = useReconcileStatus(account._id);

  if (status) {
    return children(status);
  }

  if (isError) {
    return (
      <DialogContent>
        <ErrorState onRetry={() => void refetch()} />
      </DialogContent>
    );
  }

  return <ConfirmBalanceSkeleton account={account} />;
};

export default StatusGate;
