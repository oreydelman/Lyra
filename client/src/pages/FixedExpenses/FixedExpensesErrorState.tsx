import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';


const FixedExpensesErrorState = ({ onRetry }: { onRetry: () => void }) => {
  const { t } = useTranslation('fixedExpenses');

  return (
    <EmptyState
      icon={ErrorOutlineIcon}
      title={t('errors.loadFailed')}
      description=""
      action={{ label: t('errors.retry'), onClick: onRetry, variant: 'outlined' }}
      isMuted
    />
  );
};

export default FixedExpensesErrorState;
