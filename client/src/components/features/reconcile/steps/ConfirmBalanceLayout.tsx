import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import { DialogActions, InputAdornment, Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { formatLongDay } from '@/components/features/reconcile/formatDay';
import Note from '@/components/features/reconcile/Note';
import StepContent from '@/components/features/reconcile/StepContent';
import { AccountDto } from '@/types/Account';
import { getAccountDisplayName } from '@/utils/entities/account';

export const CONFIRM_BALANCE_TEXT = { variant: 'h3', fontWeight: 700 } as const;

interface ConfirmBalanceLayoutProps {
  account: AccountDto;
  balance: ReactNode;
  comparison?: ReactNode;
  actions: ReactNode;
  inert?: boolean;
}

const ConfirmBalanceLayout = ({
  account,
  balance,
  comparison,
  actions,
  inert,
}: ConfirmBalanceLayoutProps) => {
  const { t, i18n } = useTranslation('reconcile');
  const { t: tAccounts } = useTranslation('accounts');

  return (
    <>
      <StepContent inert={inert}>
        <Column alignItems="center" textAlign="center">
          <Typography variant="body2" color="text.secondary">
            {t('confirm.label', { account: getAccountDisplayName(account, tAccounts) })}
          </Typography>
          {balance}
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
        {comparison}
      </StepContent>
      <DialogActions>{actions}</DialogActions>
    </>
  );
};

export default ConfirmBalanceLayout;
