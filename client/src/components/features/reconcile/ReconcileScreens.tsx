import { useEffect } from 'react';

import StatusGate from '@/components/features/reconcile/StatusGate';
import AddedStep from '@/components/features/reconcile/steps/AddedStep';
import BankBalanceStep from '@/components/features/reconcile/steps/BankBalanceStep';
import CategorizeRowsStep from '@/components/features/reconcile/steps/CategorizeRowsStep';
import ConfirmBalanceStep from '@/components/features/reconcile/steps/ConfirmBalanceStep';
import DifferenceStep from '@/components/features/reconcile/steps/DifferenceStep';
import MatchedStep from '@/components/features/reconcile/steps/MatchedStep';
import NoCardStep from '@/components/features/reconcile/steps/NoCardStep';
import ResultsStep from '@/components/features/reconcile/steps/ResultsStep';
import UploadStep from '@/components/features/reconcile/steps/UploadStep';
import {
  ReconcileScreen,
  useReconcileFlow,
} from '@/components/features/reconcile/useReconcileFlow';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import { AccountDto } from '@/types/Account';

interface ReconcileScreensProps {
  account: AccountDto;
  closeDialog: () => void;
  onScreenChange: (screen: ReconcileScreen) => void;
}

const ReconcileScreens = ({ account, closeDialog, onScreenChange }: ReconcileScreensProps) => {
  const flow = useReconcileFlow(account._id);
  const { paymentMethods, isSuccess } = usePaymentMethods();
  const cards = paymentMethods.filter(method => method.type === 'Credit Card');
  const needsCard = isSuccess && cards.length === 0;

  useEffect(() => onScreenChange(flow.screen), [flow.screen, onScreenChange]);

  return (
    <StatusGate accountId={account._id}>
      {status => {
        switch (flow.screen) {
          case 'confirm':
            return <ConfirmBalanceStep account={account} balance={status.balance} flow={flow} />;
          case 'matched':
            return (
              <MatchedStep account={account} balance={status.balance} closeDialog={closeDialog} />
            );
          case 'bankBalance':
            return (
              <BankBalanceStep balance={status.balance} flow={flow} closeDialog={closeDialog} />
            );
          case 'upload':
            return needsCard ? (
              <NoCardStep closeDialog={closeDialog} />
            ) : (
              <UploadStep flow={flow} />
            );
          case 'results':
            return <ResultsStep flow={flow} cards={cards} closeDialog={closeDialog} />;
          case 'categorize':
            return <CategorizeRowsStep flow={flow} />;
          case 'added':
            return <AddedStep outcome={flow.outcome} closeDialog={closeDialog} />;
          case 'difference':
            return <DifferenceStep flow={flow} closeDialog={closeDialog} />;
        }
      }}
    </StatusGate>
  );
};

export default ReconcileScreens;
