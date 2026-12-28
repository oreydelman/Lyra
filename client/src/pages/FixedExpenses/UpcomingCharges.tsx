import { Button, Card } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TOUR_TARGETS } from '@/components/features/tour/tourTargets';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import ChargeList from '@/pages/FixedExpenses/ChargeList';
import { getChargeListStyle, ROWS_ON_SMALL_SCREENS } from '@/pages/FixedExpenses/styles';
import { FixedExpenseDto } from '@/types/FixedExpense';

interface UpcomingChargesProps {
  items: FixedExpenseDto[];
  onEdit: (item: FixedExpenseDto) => void;
  onCancel: (item: FixedExpenseDto) => void;
}

const UpcomingCharges = ({ items, onEdit, onCancel }: UpcomingChargesProps) => {
  const { t } = useTranslation('fixedExpenses');
  const isSmallScreen = useIsSmallScreen();
  const [isExpanded, setIsExpanded] = useState(false);

  const isTruncated = isSmallScreen && !isExpanded && items.length > ROWS_ON_SMALL_SCREENS;
  const shown = isTruncated ? items.slice(0, ROWS_ON_SMALL_SCREENS) : items;

  return (
    <SectionLayout title={t('upcoming.title')} data-tour={TOUR_TARGETS.fixedExpensesUpcoming}>
      <Card sx={getChargeListStyle()}>
        <ChargeList items={shown} onEdit={onEdit} onCancel={onCancel} />
      </Card>
      {isTruncated && <Button onClick={() => setIsExpanded(true)}>{t('upcoming.showAll')}</Button>}
    </SectionLayout>
  );
};

export default UpcomingCharges;
