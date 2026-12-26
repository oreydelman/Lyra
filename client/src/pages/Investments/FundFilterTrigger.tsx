import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { alpha, ButtonBase, ButtonBaseProps, Typography } from '@mui/material';
import { ReactNode, Ref } from 'react';

interface FundFilterTriggerProps extends Omit<ButtonBaseProps, 'children' | 'ref' | 'sx'> {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  count: ReactNode;
}

const TRIGGER_HEIGHT = 36;

const FundFilterTrigger = ({ ref, label, count, ...buttonProps }: FundFilterTriggerProps) => (
  <ButtonBase
    ref={ref}
    {...buttonProps}
    sx={theme => ({
      height: TRIGGER_HEIGHT,
      px: 1.5,
      gap: 1,
      borderRadius: '12px',
      bgcolor: alpha(theme.palette.text.secondary, 0.08),
      maxWidth: 220,
    })}
  >
    <Typography noWrap dir="ltr" sx={{ fontSize: '0.8125rem', fontWeight: 600 }}>
      {label}
    </Typography>
    {count}
    <ExpandMoreIcon fontSize="small" />
  </ButtonBase>
);

export default FundFilterTrigger;
