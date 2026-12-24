import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Alert, alpha, Theme, Typography } from '@mui/material';
import { ReactNode } from 'react';

interface NoteProps {
  children: ReactNode;
  title?: string;
  icon?: ReactNode;
  tone?: 'info' | 'warning';
}

// MUI's info color is blue, which belongs to nothing else in Lyra.
const getInfoStyle = ({ palette }: Theme) => ({
  color: 'text.primary',
  bgcolor: alpha(palette.primary.main, 0.12),
  border: `1px solid ${alpha(palette.primary.main, 0.4)}`,
  '& .MuiAlert-icon': { color: 'primary.main' },
});

const Note = ({ children, title, icon = <InfoOutlinedIcon />, tone = 'info' }: NoteProps) => (
  <Alert
    severity={tone}
    icon={tone === 'info' ? icon : undefined}
    sx={theme => ({
      alignItems: 'center',
      textAlign: 'start',
      borderRadius: '12px',
      ...(tone === 'info' && getInfoStyle(theme)),
    })}
  >
    {title && <Typography fontWeight={700}>{title}</Typography>}
    {children}
  </Alert>
);

export default Note;
