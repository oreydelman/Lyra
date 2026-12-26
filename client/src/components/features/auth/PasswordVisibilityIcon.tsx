import { SvgIcon } from '@mui/material';
import { useId } from 'react';

import { getEyeSlashStyle } from './styles';

interface PasswordVisibilityIconProps {
  isVisible: boolean;
}

const EYE_PATH =
  'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5M12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5m0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3';
const SLASH = {
  x1: 3.5,
  y1: 3.5,
  x2: 20.5,
  y2: 20.5,
  pathLength: 1,
  strokeLinecap: 'round',
} as const;

// Lyra-only: MUI's two eye icons can only swap, and the line between them should draw itself.
const PasswordVisibilityIcon = ({ isVisible }: PasswordVisibilityIconProps) => {
  const maskId = useId();

  return (
    <SvgIcon>
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <line {...SLASH} stroke="black" strokeWidth={5} style={getEyeSlashStyle(!isVisible)} />
      </mask>
      <path d={EYE_PATH} mask={`url(#${maskId})`} />
      <line {...SLASH} stroke="currentColor" strokeWidth={2} style={getEyeSlashStyle(!isVisible)} />
    </SvgIcon>
  );
};

export default PasswordVisibilityIcon;
