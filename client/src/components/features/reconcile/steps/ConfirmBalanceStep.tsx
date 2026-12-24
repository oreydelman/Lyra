import { fromCents, toCents } from '@lyra/shared';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { Button, DialogActions, InputAdornment, Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import BalanceComparison from '@/components/features/reconcile/BalanceComparison';
import { formatLongDay } from '@/components/features/reconcile/formatDay';
import Note from '@/components/features/reconcile/Note';
import { gapLevelOf } from '@/components/features/reconcile/reconcileTotals';
import StepContent from '@/components/features/reconcile/StepContent';
import { useMoney } from '@/components/features/reconcile/useMoney';
import { ReconcileFlow, ReconcileForm } from '@/components/features/reconcile/useReconcileFlow';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import { AccountDto } from '@/types/Account';
import { getAccountDisplayName } from '@/utils/entities/account';

interface ConfirmBalanceStepProps {
  account: AccountDto;
  balance: number;
  flow: ReconcileFlow;
}

const ConfirmBalanceStep = ({ account, balance, flow }: ConfirmBalanceStepProps) => {
  const { t, i18n } = useTranslation('reconcile');
  const { t: tAccounts } = useTranslation('accounts');
  const money = useMoney();
  const bankBalance = useWatch<ReconcileForm, 'bankBalance'>({ name: 'bankBalance' });
  const hasBankBalance = typeof bankBalance === 'number' && Number.isFinite(bankBalance);
  const differenceCents = hasBankBalance ? toCents(balance) - toCents(bankBalance) : 0;
  const level = gapLevelOf(differenceCents);
  const isDifferent = hasBankBalance && level === 'gap';
  const isAlmost = hasBankBalance && level === 'almost';

  return (
    <>
      <StepContent>
        <Column alignItems="center" textAlign="center">
          <Typography variant="body2" color="text.secondary">
            {t('confirm.label', { account: getAccountDisplayName(account, tAccounts) })}
          </Typography>
          <CurrencyText value={balance} variant="h3" fontWeight={700} />
          <Typography variant="caption" color="text.secondary">
            {t('confirm.asOf', { date: formatLongDay(new Date(), i18n.language) })}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('confirm.notProjection')}
          </Typography>
        </Column>
        <Note>{t('confirm.hint')}</Note>
        {/* Thousand separators are off because that mode strips the minus sign of an overdraft. */}
        <TextInput
          name="bankBalance"
          label={t('confirm.field')}
          type="number"
          helperText={t('bank.overdraft')}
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
        {isDifferent && <BalanceComparison lyraBalance={balance} bankBalance={bankBalance} />}
        {isAlmost && (
          <Note tone="warning">
            {t('almost.body', { amount: money(fromCents(Math.abs(differenceCents))) })}
          </Note>
        )}
      </StepContent>
      <DialogActions>
        {isAlmost ? (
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
        )}
      </DialogActions>
    </>
  );
};

export default ConfirmBalanceStep;
