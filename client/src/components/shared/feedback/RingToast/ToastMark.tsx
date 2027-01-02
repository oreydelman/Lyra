import { Box } from '@mui/material';

interface ToastMarkProps {
  name: 'check' | 'alert';
  color: string;
}

const PATHS = {
  check: 'M6 12.6 10.3 16.8 18 8',
  alert: 'M12 6v7.5M12 17.8v.1',
};

const ToastMark = ({ name, color }: ToastMarkProps) => (
  <Box
    component="svg"
    aria-hidden
    viewBox="0 0 24 24"
    sx={{
      width: 24,
      height: 24,
      fill: 'none',
      color,
      stroke: 'currentColor',
      strokeWidth: 2.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    }}
  >
    <path d={PATHS[name]} />
  </Box>
);

export default ToastMark;
