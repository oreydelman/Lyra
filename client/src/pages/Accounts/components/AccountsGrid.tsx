import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { AddTile, CardGrid } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import AccountTile from '@/pages/Accounts/components/AccountTile';
import { AccountDto } from '@/types/Account';

interface AccountsGridProps {
  accounts: AccountDto[];
  selectAccount: (account: AccountDto) => void;
  openCreateDialog: () => void;
}

export const ACCOUNT_GRID_COLUMNS = { xs: 2, md: 3 };

const AccountsGrid = ({ accounts, selectAccount, openCreateDialog }: AccountsGridProps) => {
  const { t } = useTranslation('accounts');

  return (
    <Column spacing={2}>
      <CardGrid columns={ACCOUNT_GRID_COLUMNS} sx={{ gap: { xs: 1.5, md: 2 } }}>
        {accounts.map(account => (
          <AccountTile key={account._id} account={account} selectAccount={selectAccount} />
        ))}
        <AddTile label={t('newAccount')} onClick={openCreateDialog} />
      </CardGrid>
      {accounts.length === 1 && (
        <Typography variant="body2" color="text.secondary">
          {t('singleAccountHint')}
        </Typography>
      )}
    </Column>
  );
};

export default AccountsGrid;
