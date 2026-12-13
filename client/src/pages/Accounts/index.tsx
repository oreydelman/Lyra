import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import PageLayout from '@/components/shared/layout/page/PageLayout';
import { usePageHeader } from '@/components/shared/layout/PageHeaderContext';
import { useOpen } from '@/hooks/common/useOpen';
import AccountsDialogManager from '@/pages/Accounts/AccountsDialogManager';
import AccountsPageContent from '@/pages/Accounts/AccountsPageContent';
import { AccountDto } from '@/types/Account';

const Accounts = () => {
  const { t } = useTranslation('accounts');
  const [isCreateDialogOpen, openCreateDialog, closeCreateDialog] = useOpen();
  const [selectedAccount, setSelectedAccount] = useState<AccountDto>();

  usePageHeader(t('pageTitle'));

  const closeEditDialog = () => setSelectedAccount(undefined);

  return (
    <PageLayout>
      <AccountsPageContent
        selectAccount={setSelectedAccount}
        openCreateDialog={openCreateDialog}
      />
      <AccountsDialogManager
        isCreateOpen={isCreateDialogOpen}
        selectedAccount={selectedAccount}
        onCloseCreate={closeCreateDialog}
        onCloseEdit={closeEditDialog}
      />
    </PageLayout>
  );
};

export default Accounts;
