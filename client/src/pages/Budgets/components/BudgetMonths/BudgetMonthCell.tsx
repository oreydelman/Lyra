import CheckIcon from '@mui/icons-material/Check';
import { ButtonBase } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import {
  getExistingBudgetDotStyle,
  getMonthCellStyle,
} from '@/pages/Budgets/components/BudgetMonths/styles';

interface BudgetMonthCellProps {
  label: string;
  accessibleLabel: string;
  isSelected: boolean;
  hasBudget: boolean;
  toggleMonth: () => void;
}

const BudgetMonthCell = ({
  label,
  accessibleLabel,
  isSelected,
  hasBudget,
  toggleMonth,
}: BudgetMonthCellProps) => (
  <ButtonBase
    onClick={toggleMonth}
    aria-pressed={isSelected}
    aria-label={accessibleLabel}
    sx={getMonthCellStyle(isSelected)}
  >
    {isSelected && <CheckIcon sx={{ fontSize: '1rem' }} />}
    {label}
    {hasBudget && <Row aria-hidden sx={getExistingBudgetDotStyle()}>{null}</Row>}
  </ButtonBase>
);

export default BudgetMonthCell;
