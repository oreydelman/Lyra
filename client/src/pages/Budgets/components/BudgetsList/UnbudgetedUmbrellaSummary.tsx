import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { ButtonBase } from '@mui/material';

import SpentRow from '@/pages/Budgets/components/BudgetsList/SpentRow';
import {
  getExpandArrowStyle,
  getPressableRowStyle,
} from '@/pages/Budgets/components/BudgetsList/styles';

interface UnbudgetedUmbrellaSummaryProps {
  name: string;
  icon: string;
  color: string;
  spent: number;
  isOpen: boolean;
  toggle: () => void;
}

const UnbudgetedUmbrellaSummary = ({ isOpen, toggle, ...look }: UnbudgetedUmbrellaSummaryProps) => (
  <ButtonBase
    component="button"
    aria-expanded={isOpen}
    onClick={toggle}
    sx={getPressableRowStyle()}
  >
    <SpentRow
      {...look}
      action={
        <ExpandMoreIcon
          fontSize="small"
          sx={{ ...getExpandArrowStyle(isOpen), display: 'block' }}
        />
      }
    />
  </ButtonBase>
);

export default UnbudgetedUmbrellaSummary;
