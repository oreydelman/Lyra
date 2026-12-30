import CheckIcon from '@mui/icons-material/Check';
import { Chip } from '@mui/material';

import { getLineToggleStyle } from '@/components/features/yearWrap/styles';

interface ShareLineToggleProps {
  label: string;
  isShown: boolean;
  toggle: () => void;
}

// Not a MyUI chip: those apply a preset or pick one, and here several are on at once.
const ShareLineToggle = ({ label, isShown, toggle }: ShareLineToggleProps) => (
  <Chip
    component="button"
    type="button"
    label={label}
    icon={isShown ? <CheckIcon fontSize="small" /> : undefined}
    onClick={toggle}
    aria-pressed={isShown}
    sx={getLineToggleStyle(isShown)}
  />
);

export default ShareLineToggle;
