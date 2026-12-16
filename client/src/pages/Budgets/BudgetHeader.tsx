import AddIcon from '@mui/icons-material/Add';
import { Button } from '@mui/material';
import { usePageHeader } from '@oreydelman/myui/shell';
import { Dayjs } from 'dayjs';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import Row from '@/components/shared/layout/containers/Row';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useNavBarMonth } from '@/hooks/common/useNavBarMonth';

interface BudgetHeaderProps {
  date: Dayjs;
  onDateChange: (newDate: Dayjs) => void;
  onCreateBudget: () => void;
}

const BudgetHeader = ({ date, onDateChange, onCreateBudget }: BudgetHeaderProps) => {
  const { t } = useTranslation('budgets');
  const isSmallScreen = useIsSmallScreen();

  usePageHeader(t('pageTitle'));

  const changeDate = useCallback(
    (newDate: Dayjs) => {
      if (newDate) {
        onDateChange(newDate.startOf('month'));
      }
    },
    [onDateChange]
  );

  useNavBarMonth(date, changeDate);

  if (isSmallScreen) {
    return null;
  }

  return (
    <Row justifyContent="flex-end">
      <Button variant="contained" startIcon={<AddIcon />} onClick={onCreateBudget}>
        {t('createBudget')}
      </Button>
    </Row>
  );
};

export default BudgetHeader;
