import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

import ConfirmBalanceLayout, {
  CONFIRM_BALANCE_TEXT,
} from '@/components/features/reconcile/steps/ConfirmBalanceLayout';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import { AccountDto } from '@/types/Account';

const ConfirmBalanceSkeleton = ({ account }: { account: AccountDto }) => {
  const { t } = useTranslation('reconcile');

  return (
    <ConfirmBalanceLayout
      inert
      account={account}
      balance={<SkeletonText {...CONFIRM_BALANCE_TEXT} width={184} />}
      actions={
        <Button variant="contained" startIcon={<VerifiedUserIcon />} disabled>
          {t('confirm.yes')}
        </Button>
      }
    />
  );
};

export default ConfirmBalanceSkeleton;
