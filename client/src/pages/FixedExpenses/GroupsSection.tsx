import { Box, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { TOUR_TARGETS } from '@/components/features/tour/tourTargets';
import GroupCard from '@/pages/FixedExpenses/GroupCard';
import { getGroupGridStyle } from '@/pages/FixedExpenses/styles';
import { FixedExpenseGroup } from '@/utils/entities/fixedExpenseGroups';

interface GroupsSectionProps {
  groups: FixedExpenseGroup[];
  onOpen: (group: FixedExpenseGroup) => void;
}

const GroupsSection = ({ groups, onOpen }: GroupsSectionProps) => {
  const { t } = useTranslation('fixedExpenses');

  return (
    <Column spacing={1.5} data-tour={TOUR_TARGETS.fixedExpensesGroups}>
      <Typography variant="h6" fontWeight={700}>
        {t('groups.title')}
      </Typography>
      <Box sx={getGroupGridStyle()}>
        {groups.map(group => (
          <GroupCard key={group.id} group={group} onOpen={onOpen} />
        ))}
      </Box>
    </Column>
  );
};

export default GroupsSection;
