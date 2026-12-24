import { SvgIconComponent } from '@mui/icons-material';
import CloseIcon from '@mui/icons-material/Close';
import { ButtonBase, Typography } from '@mui/material';

import { getRepeatButtonStyle } from '@/pages/Transactions/components/TransactionForm/styles';

interface RepeatButtonProps {
  label: string;
  icon: SvgIconComponent;
  isSelected: boolean;
  onClick: () => void;
}

// Not MyUI: its toggles always keep one option selected, while these two start with none and a
// second tap clears the choice.
const RepeatButton = ({ label, icon: Icon, isSelected, onClick }: RepeatButtonProps) => (
  <ButtonBase aria-pressed={isSelected} onClick={onClick} sx={getRepeatButtonStyle(isSelected)}>
    <Icon sx={{ fontSize: 20 }} />
    <Typography component="span" fontSize="0.9375rem" fontWeight={600} noWrap>
      {label}
    </Typography>
    {isSelected && <CloseIcon sx={{ fontSize: 16 }} />}
  </ButtonBase>
);

export default RepeatButton;
