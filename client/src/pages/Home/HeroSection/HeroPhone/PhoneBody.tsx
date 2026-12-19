import { Box } from '@mui/material';
import { type ReactNode } from 'react';

import { PHONE } from '@/pages/Home/HeroSection/HeroPhone/phoneGeometry';
import {
  getBackPlateStyle,
  getBezelStyle,
  getExtrusionLayerStyle,
  getFillLayerStyle,
  getFrontFrameStyle,
  getSideButtonStyle,
} from '@/pages/Home/HeroSection/HeroPhone/styles';

interface PhoneBodyProps {
  children: ReactNode;
}

const EXTRUSION_STEP_PX = 1.5;
const EXTRUSION_DEPTHS = Array.from(
  { length: Math.floor(PHONE.depth / EXTRUSION_STEP_PX) },
  (_, index) => (index + 1) * EXTRUSION_STEP_PX,
);

const SIDE_BUTTONS = [
  { id: 'action', side: 'left', top: 118, height: 28 },
  { id: 'volumeUp', side: 'left', top: 166, height: 52 },
  { id: 'volumeDown', side: 'left', top: 228, height: 52 },
  { id: 'power', side: 'right', top: 188, height: 84 },
] as const;

// Stacked layers behind the face give the frame a visible edge once the phone is tilted.
const PhoneBody = ({ children }: PhoneBodyProps) => (
  <Box sx={getFillLayerStyle}>
    <Box sx={getBackPlateStyle} />
    {EXTRUSION_DEPTHS.map(depth => (
      <Box key={depth} sx={getExtrusionLayerStyle(depth)} />
    ))}
    {SIDE_BUTTONS.map(button => (
      <Box key={button.id} sx={getSideButtonStyle(button.side, button.top, button.height)} />
    ))}
    <Box sx={getFrontFrameStyle}>
      <Box sx={getBezelStyle} />
    </Box>
    {children}
  </Box>
);

export default PhoneBody;
