import { toCents } from '@lyra/shared';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import { Button, DialogActions, InputAdornment, Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import BackButton from '@/components/features/reconcile/BackButton';
import BalanceComparison from '@/components/features/reconcile/BalanceComparison';
import { isCloseEnough } from '@/components/features/reconcile/reconcileTotals';
import StepContent from '@/components/features/reconcile/StepContent';
import { ReconcileFlow, ReconcileForm } from '@/components/features/reconcile/useReconcileFlow';

interface BankBalanceStepProps {
  balance: number;
  flow: ReconcileFlow;
  closeDialog: () => void;
}

const BankBalanceStep = ({ balance, flow, closeDialog }: BankBalanceStepProps) => {
  const { t } = useTranslation('reconcile');
  const bankBalance = useWatch<ReconcileForm, 'bankBalance'>({ name: 'bankBalance' });
  const hasBalance = typeof bankBalance === 'number' && Number.isFinite(bankBalance);
  const isAcceptable = hasBalance && isCloseEnough(toCents(balance) - toCents(bankBalance));

  return (
    <>
      <StepContent>
        <BackButton goBack={() => flow.goTo('confirm')} />
        <Typography variant="h5" fontWeight={700}>
          {t('bank.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('bank.hint')}
        </Typography>
        {/* Thousand separators are off because that mode strips the minus sign of an overdraft. */}
        <TextInput
          name="bankBalance"
          label={t('bank.field')}
          type="number"
          helperText={t('bank.overdraft')}
          autoFocus
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <AccountBalanceOutlinedIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        {hasBalance && <BalanceComparison lyraBalance={balance} bankBalance={bankBalance} />}
      </StepContent>
      <DialogActions>
        {isAcceptable ? (
          <Button color="inherit" onClick={flow.acceptDifference} disabled={flow.isVerifying}>
            {t('accept')}
          </Button>
        ) : (
          <Button color="inherit" onClick={closeDialog}>
            {t('bank.skip')}
          </Button>
        )}
        <Button
          variant="contained"
          disabled={!hasBalance}
          loading={flow.isVerifying}
          onClick={() => flow.submitBankBalance(balance)}
        >
          {t('bank.next')}
        </Button>
      </DialogActions>
    </>
  );
};

export default BankBalanceStep;
