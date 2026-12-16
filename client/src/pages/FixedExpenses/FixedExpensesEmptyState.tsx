import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { TOUR_TARGETS } from '@/components/features/tour/tourTargets';

const FixedExpensesEmptyState = ({ onAdd }: { onAdd: () => void }) => {
  const { t } = useTranslation('fixedExpenses');

  return (
    <EmptyState
      icon={EventRepeatIcon}
      title={t('empty.title')}
      description={t('empty.body')}
      action={{ label: t('add'), onClick: onAdd, buttonProps: { 'data-tour': TOUR_TARGETS.fixedExpensesAdd } }}
    />
  );
};

export default FixedExpensesEmptyState;
