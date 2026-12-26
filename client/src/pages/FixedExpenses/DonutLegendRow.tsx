import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';

import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { getLegendDotStyle, LEGEND_ROW } from '@/pages/FixedExpenses/styles';
import { FixedExpenseGroup } from '@/utils/entities/fixedExpenseGroups';

const DonutLegendRow = ({ group }: { group: FixedExpenseGroup }) => {
  const { t } = useTranslation('fixedExpenses');

  return (
    <ListRowLayout
      {...LEGEND_ROW}
      icon={<Box sx={getLegendDotStyle(group.id)} />}
      title={t(`groups.${group.id}`)}
      value={`${Math.round(group.share * 100)}%`}
    />
  );
};

export default DonutLegendRow;
