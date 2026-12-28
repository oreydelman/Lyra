import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { ButtonBase, Typography, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { MouseEvent, ReactNode } from 'react';

import { getSettingsRowStyle } from '@/components/features/users/SettingsModal/styles';

interface SettingsRowProps {
  icon: ReactNode;
  label: string;
  helper?: string;
  // An address: one line, read left to right, cut with "…" when too long.
  email?: string;
  value?: string;
  isDestructive?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  children?: ReactNode;
}

// MyUI's SettingsRow has no icon and can't be tapped, and ListRow cuts off long helper text.
const SettingsRow = ({
  icon,
  label,
  helper,
  email,
  value,
  isDestructive,
  onClick,
  children,
}: SettingsRowProps) => {
  const { direction } = useTheme();
  const Chevron = direction === 'rtl' ? ChevronLeftIcon : ChevronRightIcon;

  const content = (
    <>
      {icon}
      <Column spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          component="span"
          fontWeight={600}
          color={isDestructive ? 'error' : 'text.primary'}
        >
          {label}
        </Typography>
        {helper && (
          <Typography variant="caption" color="text.secondary">
            {helper}
          </Typography>
        )}
        {email && (
          <Typography
            variant="caption"
            color="text.secondary"
            dir="ltr"
            noWrap
            style={{ textAlign: direction === 'rtl' ? 'right' : 'left' }}
          >
            {email}
          </Typography>
        )}
      </Column>
      {value && (
        <Typography variant="body2" component="span" color="text.secondary" flexShrink={0}>
          {value}
        </Typography>
      )}
      {children}
      {onClick && <Chevron fontSize="small" sx={{ color: 'text.secondary' }} />}
    </>
  );

  if (!onClick) {
    return (
      <Row alignItems="center" spacing={1.5} sx={getSettingsRowStyle()}>
        {content}
      </Row>
    );
  }

  return (
    <ButtonBase onClick={onClick} sx={getSettingsRowStyle(true)}>
      {content}
    </ButtonBase>
  );
};

export default SettingsRow;
