import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { TOUR_TARGETS } from '@/components/features/tour/tourTargets';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import { getGroupGridStyle } from '@/pages/FixedExpenses/styles';

const GroupsSection = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation('fixedExpenses');

  return (
    <SectionLayout title={t('groups.title')} data-tour={TOUR_TARGETS.fixedExpensesGroups}>
      <Box sx={getGroupGridStyle()}>{children}</Box>
    </SectionLayout>
  );
};

export default GroupsSection;
