import { Box } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { getUsageBarStyle, getUsagePartStyle } from '@/pages/Budgets/components/BudgetsList/styles';
import { BudgetUsage } from '@/utils/entities/budgetUsage';

interface BudgetUsageBarProps {
  usage: BudgetUsage;
}

const BudgetUsageBar = ({ usage }: BudgetUsageBarProps) => (
  <Row component="span" aria-hidden sx={{ ...getUsageBarStyle(), gridArea: 'bar' }}>
    <Box
      component="span"
      sx={getUsagePartStyle(usage.usedPercent, ({ palette }) =>
        usage.status === 'low' ? palette.warning.main : palette.text.secondary
      )}
    />
    <Box
      component="span"
      sx={getUsagePartStyle(usage.overPercent, ({ palette }) => palette.error.main)}
    />
  </Row>
);

export default BudgetUsageBar;
