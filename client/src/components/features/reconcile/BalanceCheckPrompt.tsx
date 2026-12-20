import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { getBalanceCheckStatus } from '@/components/features/reconcile/getBalanceCheckStatus';
import { AccountDto } from '@/types/Account';

interface BalanceCheckPromptProps {
  account: AccountDto;
  openCheck: () => void;
}

const BalanceCheckPrompt = ({ account, openCheck }: BalanceCheckPromptProps) => {
  const { t } = useTranslation('reconcile');
  const status = getBalanceCheckStatus(account.lastVerifiedAt);

  if (status === 'current') {
    return null;
  }

  return (
    <Button
      size="small"
      color={status === 'due' ? 'warning' : 'primary'}
      onClick={openCheck}
      sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
    >
      {t('entry.prompt')}
    </Button>
  );
};

export default BalanceCheckPrompt;
