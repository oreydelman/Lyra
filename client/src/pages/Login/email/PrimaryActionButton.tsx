import { Box, Button, CircularProgress } from '@mui/material';
import { ReactNode } from 'react';

import { getPrimaryActionStyle, visuallyHiddenStyle } from './styles';

interface PrimaryActionButtonProps {
  children: ReactNode;
  isPending?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  form?: string;
}

const PrimaryActionButton = ({
  children,
  isPending = false,
  disabled = false,
  onClick,
  type = 'button',
  form,
}: PrimaryActionButtonProps) => (
  <Button
    variant="contained"
    fullWidth
    type={type}
    form={form}
    onClick={onClick}
    disabled={disabled || isPending}
    aria-busy={isPending}
    sx={getPrimaryActionStyle}
  >
    {isPending ? (
      <>
        <CircularProgress size={22} color="inherit" aria-hidden />
        {/* The label stays for screen readers while the spinner shows. */}
        <Box component="span" sx={visuallyHiddenStyle}>
          {children}
        </Box>
      </>
    ) : (
      children
    )}
  </Button>
);

export default PrimaryActionButton;
