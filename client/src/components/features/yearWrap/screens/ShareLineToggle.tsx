import CheckIcon from '@mui/icons-material/Check';
import { Chip } from '@mui/material';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import { getLineToggleStyle } from '@/components/features/yearWrap/styles';

interface ShareLineToggleProps {
  label: string;
  isShown: boolean;
  ink: NoteInk;
  toggle: () => void;
}

// Not a MyUI chip: those apply a preset or pick one, and here several are on at once.
const ShareLineToggle = ({ label, isShown, ink, toggle }: ShareLineToggleProps) => (
  <Chip
    component="button"
    type="button"
    label={label}
    icon={isShown ? <CheckIcon fontSize="small" /> : undefined}
    onClick={toggle}
    aria-pressed={isShown}
    sx={getLineToggleStyle(ink, isShown)}
  />
);

export default ShareLineToggle;
