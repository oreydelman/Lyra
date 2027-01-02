import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TOAST_RING } from '@/components/shared/feedback/RingToast/styles';
import ToastCard from '@/components/shared/feedback/RingToast/ToastCard';
import ToastGlyph from '@/components/shared/feedback/RingToast/ToastGlyph';
import { BudgetContent } from '@/components/shared/feedback/RingToast/types';
import BudgetRing from '@/pages/Budgets/components/BudgetRings/BudgetRing';
import { getLeftColor } from '@/pages/Budgets/components/BudgetsList/styles';
import { useUsageText } from '@/pages/Budgets/components/BudgetsList/useUsageText';

// The ring fills only once the toast has landed, so the change is seen.
const LANDING_MS = 380;

const BudgetToast = ({ budget }: BudgetContent) => {
  const { t } = useTranslation('transactions');
  const describeLeft = useUsageText();
  const [hasLanded, setHasLanded] = useState(false);
  const { name, icon, color, monthName, before, after } = budget;

  useEffect(() => {
    const landing = setTimeout(() => setHasLanded(true), LANDING_MS);

    return () => clearTimeout(landing);
  }, []);

  return (
    <ToastCard
      ring={
        <BudgetRing usage={hasLanded ? after : before} {...TOAST_RING}>
          <ToastGlyph icon={icon} color={color} />
        </BudgetRing>
      }
      title={
        <>
          <Box component="span" sx={visuallyHidden}>
            {`${t('messages.createSuccess')}. `}
          </Box>
          {describeLeft(after)}
        </>
      }
      titleColor={getLeftColor(after.status)}
      detail={monthName ? t('messages.budgetOfMonth', { name, month: monthName }) : name}
    />
  );
};

export default BudgetToast;
