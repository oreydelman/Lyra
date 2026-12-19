import { Box, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { AddTile } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import AccountTile from '@/pages/Accounts/components/AccountTile';
import { getAccountsGridStyle } from '@/pages/Accounts/components/styles';
import { AccountDto } from '@/types/Account';

interface AccountsGridProps {
  accounts: AccountDto[];
  selectAccount: (account: AccountDto) => void;
  openCreateDialog: () => void;
}

const AccountsGrid = ({ accounts, selectAccount, openCreateDialog }: AccountsGridProps) => {
  const { t } = useTranslation('accounts');

  return (
    <Column spacing={2}>
      <Box sx={getAccountsGridStyle()}>
        {accounts.map(account => (
          <AccountTile key={account._id} account={account} selectAccount={selectAccount} />
        ))}
        <AddTile label={t('newAccount')} onClick={openCreateDialog} sx={{ minHeight: 112 }} />
      </Box>
      {accounts.length === 1 && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 520 }}>
          {t('singleAccountHint')}
        </Typography>
      )}
    </Column>
  );
};

export default AccountsGrid;
