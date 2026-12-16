import ShowChartIcon from '@mui/icons-material/ShowChart';
import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { TOUR_TARGETS } from '@/components/features/tour/tourTargets';

interface InvestmentsEmptyStateProps {
  onAddPurchase: () => void;
}

const InvestmentsEmptyState = ({ onAddPurchase }: InvestmentsEmptyStateProps) => {
  const { t } = useTranslation('investments');

  return (
    <EmptyState
      icon={ShowChartIcon}
      title={t('empty.title')}
      description={t('empty.body')}
      action={{ label: t('empty.cta'), onClick: onAddPurchase, buttonProps: { 'data-tour': TOUR_TARGETS.investmentsAdd } }}
    />
  );
};

export default InvestmentsEmptyState;
