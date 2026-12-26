import { fromCents, toCents } from '@lyra/shared';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { Button } from '@mui/material';
import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import BalanceComparison from '@/components/features/reconcile/BalanceComparison';
import Note from '@/components/features/reconcile/Note';
import { gapLevelOf } from '@/components/features/reconcile/reconcileTotals';
import ConfirmBalanceLayout, {
  CONFIRM_BALANCE_TEXT,
} from '@/components/features/reconcile/steps/ConfirmBalanceLayout';
import { useMoney } from '@/components/features/reconcile/useMoney';
import { ReconcileFlow, ReconcileForm } from '@/components/features/reconcile/useReconcileFlow';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import { AccountDto } from '@/types/Account';

interface ConfirmBalanceStepProps {
  account: AccountDto;
  balance: number;
  flow: ReconcileFlow;
}

const ConfirmBalanceStep = ({ account, balance, flow }: ConfirmBalanceStepProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();
  const bankBalance = useWatch<ReconcileForm, 'bankBalance'>({ name: 'bankBalance' });
  const hasBankBalance = typeof bankBalance === 'number' && Number.isFinite(bankBalance);
  const differenceCents = hasBankBalance ? toCents(balance) - toCents(bankBalance) : 0;
  const level = gapLevelOf(differenceCents);
  const isDifferent = hasBankBalance && level === 'gap';
  const isAlmost = hasBankBalance && level === 'almost';

  return (
    <ConfirmBalanceLayout
      account={account}
      balance={<CurrencyText value={balance} {...CONFIRM_BALANCE_TEXT} />}
      comparison={
        <>
          {isDifferent && <BalanceComparison lyraBalance={balance} bankBalance={bankBalance} />}
          {isAlmost && (
            <Note tone="warning">
              {t('almost.body', { amount: money(fromCents(Math.abs(differenceCents))) })}
            </Note>
          )}
        </>
      }
      actions={
        isAlmost ? (
          <>
            <Button color="inherit" onClick={() => flow.submitBalance(balance)}>
              {t('almost.search')}
            </Button>
            <Button
              variant="contained"
              startIcon={<VerifiedUserIcon />}
              loading={flow.isVerifying}
              onClick={flow.acceptDifference}
            >
              {t('almost.verify')}
            </Button>
          </>
        ) : (
          <Button
            variant="contained"
            startIcon={isDifferent ? undefined : <VerifiedUserIcon />}
            loading={flow.isVerifying}
            onClick={() => flow.submitBalance(balance)}
          >
            {isDifferent ? t('bank.next') : t('confirm.yes')}
          </Button>
        )
      }
    />
  );
};

export default ConfirmBalanceStep;
