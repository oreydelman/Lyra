import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Alert, Button, DialogActions, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { formatLongDay } from '@/components/features/reconcile/formatDay';
import StepContent from '@/components/features/reconcile/StepContent';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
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

  return (
    <>
      <StepContent alignItems="center" textAlign="center">
        <Column alignItems="center">
          <Typography variant="body2" color="text.secondary">
            {t('confirm.label', { account: getAccountDisplayName(account, tAccounts) })}
          </Typography>
          <CurrencyText value={balance} variant="h3" fontWeight={700} />
          <Typography variant="caption" color="text.secondary">
            {t('confirm.asOf', { date: formatLongDay(new Date(), i18n.language) })}
          </Typography>
        </Column>
        <Typography variant="h6" fontWeight={700}>
          {t('confirm.question')}
        </Typography>
        <Alert severity="info" icon={<InfoOutlinedIcon />} sx={{ textAlign: 'start' }}>
          {t('confirm.hint')}
        </Alert>
      </StepContent>
      <DialogActions>
        <Button variant="outlined" onClick={flow.reportDifference} disabled={flow.isVerifying}>
          {t('confirm.no')}
        </Button>
        <Button variant="contained" onClick={flow.confirmMatch} loading={flow.isVerifying}>
          {t('confirm.yes')}
        </Button>
      </DialogActions>
    </>
  );
};

export default ConfirmBalanceStep;
