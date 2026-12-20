import { ReconcileStatus } from '@lyra/shared';
import { DialogContent } from '@mui/material';
import { ErrorState } from '@oreydelman/myui/ui';
import { ReactNode } from 'react';

import ConfirmBalanceSkeleton from '@/components/features/reconcile/steps/ConfirmBalanceSkeleton';
import { useReconcileStatus } from '@/hooks/reconcile/useReconcileStatus';

interface StatusGateProps {
  accountId: string;
  children: (status: ReconcileStatus) => ReactNode;
}

const StatusGate = ({ accountId, children }: StatusGateProps) => {
  const { data: status, isError, refetch } = useReconcileStatus(accountId);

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

  return <ConfirmBalanceSkeleton />;
};

export default StatusGate;
