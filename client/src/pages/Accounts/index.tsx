import { usePageHeader, usePrimaryAction } from '@oreydelman/myui/shell';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import ManagementPage from '@/components/shared/management/ManagementPage';
import { useOpen } from '@/hooks/common/useOpen';
import AccountsDialogManager from '@/pages/Accounts/AccountsDialogManager';
import AccountsPageContent from '@/pages/Accounts/AccountsPageContent';
import { AccountDto } from '@/types/Account';

const Accounts = () => {
  const { t } = useTranslation('accounts');
  const [isCreateDialogOpen, openCreateDialog, closeCreateDialog] = useOpen();
  const [selectedAccount, setSelectedAccount] = useState<AccountDto>();

  usePageHeader(t('pageTitle'));
  usePrimaryAction(openCreateDialog);

  const closeEditDialog = () => setSelectedAccount(undefined);

  return (
    <ManagementPage title={t('pageTitle')} subtitle={t('subtitle')} isSubtitleDesktopOnly>
      <AccountsPageContent selectAccount={setSelectedAccount} openCreateDialog={openCreateDialog} />
      <AccountsDialogManager
        isCreateOpen={isCreateDialogOpen}
        selectedAccount={selectedAccount}
        onCloseCreate={closeCreateDialog}
        onCloseEdit={closeEditDialog}
      />
    </ManagementPage>
  );
};

export default Accounts;
