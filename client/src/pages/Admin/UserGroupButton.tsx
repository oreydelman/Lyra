import { ButtonBase, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getUserGroupButtonStyle, getUserGroupSwatchStyle } from './styles';
import { UserGroupKey } from './userGroups';

interface UserGroupButtonProps {
  group: UserGroupKey;
  count: ReactNode;
  isSelected?: boolean;
  onToggle?: () => void;
}

// Not MyUI: FilterChips has no color key or count, and this doubles as the legend of the bar.
const UserGroupButton = ({ group, count, isSelected = false, onToggle }: UserGroupButtonProps) => {
  const { t } = useTranslation('admin');

  return (
    <ButtonBase
      onClick={onToggle}
      aria-pressed={isSelected}
      sx={getUserGroupButtonStyle(isSelected)}
    >
      <Row sx={getUserGroupSwatchStyle(group)}>{null}</Row>
      <Typography component="span" sx={{ flex: 1, minWidth: 0, fontSize: 13.5, lineHeight: 1.25 }}>
        {t(`allUsers.groups.${group}`)}
      </Typography>
      <Typography component="span" sx={{ fontSize: 14, fontWeight: 700 }}>
        {count}
      </Typography>
    </ButtonBase>
  );
};

export default UserGroupButton;
