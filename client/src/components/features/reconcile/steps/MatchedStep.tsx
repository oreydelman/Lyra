import { fromCents, toCents } from '@lyra/shared';
import { Button, Card, DialogActions, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import AccountIcon from '@/components/features/accounts/AccountIcon';
import { gapLevelOf } from '@/components/features/reconcile/reconcileTotals';
import ResultMark from '@/components/features/reconcile/ResultMark';
import StepContent from '@/components/features/reconcile/StepContent';
import { useMoney } from '@/components/features/reconcile/useMoney';
import { ReconcileForm } from '@/components/features/reconcile/useReconcileFlow';
import VerifiedStamp from '@/components/features/reconcile/VerifiedStamp';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import { AccountDto } from '@/types/Account';
import { getAccountDisplayName } from '@/utils/entities/account';

interface MatchedStepProps {
  account: AccountDto;
  balance: number;
  closeDialog: () => void;
}

const MatchedStep = ({ account, balance, closeDialog }: MatchedStepProps) => {
  const { t } = useTranslation('reconcile');
  const { t: tAccounts } = useTranslation('accounts');
  const money = useMoney();
  const { getValues } = useFormContext<ReconcileForm>();
  const bankBalance = getValues('bankBalance');
  const gapCents = bankBalance === null ? 0 : Math.abs(toCents(balance) - toCents(bankBalance));
  const isAccepted = gapLevelOf(gapCents) !== 'match';

  return (
    <>
      <StepContent alignItems="center" textAlign="center">
        <ResultMark tone="success" />
        <Typography variant="h5" fontWeight={700}>
          {t(isAccepted ? 'matched.acceptedTitle' : 'matched.title')}
        </Typography>
        <Typography color="text.secondary">
          {isAccepted
            ? t('matched.acceptedBody', { amount: money(fromCents(gapCents)) })
            : t('matched.body')}
        </Typography>
        {!isAccepted && gapCents > 0 && (
          <Typography variant="caption" color="text.secondary">
            {t('matched.exact', { amount: money(fromCents(gapCents)) })}
          </Typography>
        )}
        <Card variant="outlined" sx={{ alignSelf: 'stretch', p: 2 }}>
          <Row alignItems="center" spacing={1.5}>
            <AccountIcon icon={account.icon} />
            <Column flex={1} alignItems="flex-start" minWidth={0}>
              <Typography fontWeight={700}>{getAccountDisplayName(account, tAccounts)}</Typography>
              <VerifiedStamp date={new Date()} />
            </Column>
            <CurrencyText value={balance} fontWeight={700} />
          </Row>
        </Card>
      </StepContent>
      <DialogActions>
        <Button variant="contained" onClick={closeDialog}>
          {t('matched.close')}
        </Button>
      </DialogActions>
    </>
  );
};

export default MatchedStep;
