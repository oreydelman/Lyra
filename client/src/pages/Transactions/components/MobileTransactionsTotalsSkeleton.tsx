import { Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import StatLayout from '@/components/shared/ui/StatLayout';
import MobileTransactionsTotalsCard from '@/pages/Transactions/components/MobileTransactionsTotalsCard';
import { MOBILE_TOTAL_STAT } from '@/pages/Transactions/components/styles';

const MobileTransactionsTotalsSkeleton = () => {
  const { t } = useTranslation('transactions');
  const amount = <Skeleton width={80} />;

  return (
    <MobileTransactionsTotalsCard
      income={<StatLayout {...MOBILE_TOTAL_STAT} label={t('typeToggle.income')} value={amount} />}
      expenses={
        <StatLayout {...MOBILE_TOTAL_STAT} label={t('typeToggle.expenses')} value={amount} />
      }
    />
  );
};

export default MobileTransactionsTotalsSkeleton;
