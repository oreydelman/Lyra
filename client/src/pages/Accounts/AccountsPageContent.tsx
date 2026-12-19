import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import EntityError from '@/components/entities/EntityError';
import { useAccounts } from '@/hooks/entities/useAccounts';
import AccountsGrid from '@/pages/Accounts/components/AccountsGrid';
import AccountsSkeleton from '@/pages/Accounts/components/AccountsSkeleton';
import { AccountDto } from '@/types/Account';

interface AccountContentPageProps {
  selectAccount: (account: AccountDto) => void;
  openCreateDialog: () => void;
}

const AccountsPageContent = ({ selectAccount, openCreateDialog }: AccountContentPageProps) => {
  const { t } = useTranslation('accounts');
  const { accounts, isLoading, error, refetch } = useAccounts();

  if (error) {
    return <EntityError entityName="accounts" refetch={refetch} />;
  }

  if (isLoading) {
    return <AccountsSkeleton />;
  }

  if (!accounts.length) {
    return (
      <EmptyState
        icon={AccountBalanceWalletIcon}
        title={t('empty.title')}
        description={t('empty.subtitle')}
        action={{ label: t('actions.create'), onClick: openCreateDialog }}
      />
    );
  }

  return (
    <AccountsGrid
      accounts={accounts}
      selectAccount={selectAccount}
      openCreateDialog={openCreateDialog}
    />
  );
};

export default AccountsPageContent;
