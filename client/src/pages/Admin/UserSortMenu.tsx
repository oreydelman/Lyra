import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { Button, ListItemText, Menu, MenuItem } from '@mui/material';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { USER_SORT_KEYS, USER_SORT_LABEL_KEYS, UserSort, UserSortKey } from './sortUsers';
import { getQuietButtonStyle } from './styles';

interface UserSortMenuProps {
  sort: UserSort;
  onChange?: (key: UserSortKey) => void;
}

// Not MyUI: ActionMenu is for actions, and this menu picks a value.
const UserSortMenu = ({ sort, onChange }: UserSortMenuProps) => {
  const { t } = useTranslation('admin');
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const DirectionIcon = sort.direction === 'desc' ? ArrowDownwardIcon : ArrowUpwardIcon;

  const closeMenu = () => setAnchorEl(null);

  useBackLayer(anchorEl !== null, closeMenu);

  const chooseSort = (key: UserSortKey) => {
    onChange?.(key);
    closeMenu();
  };

  return (
    <>
      <Button
        variant="outlined"
        color="inherit"
        sx={getQuietButtonStyle()}
        aria-haspopup="menu"
        aria-expanded={anchorEl !== null}
        aria-label={t('allUsers.sortBy', { field: t(USER_SORT_LABEL_KEYS[sort.key]) })}
        endIcon={<DirectionIcon />}
        onClick={event => setAnchorEl(event.currentTarget)}
      >
        {t(USER_SORT_LABEL_KEYS[sort.key])}
      </Button>
      <Menu anchorEl={anchorEl} open={anchorEl !== null} onClose={closeMenu}>
        {USER_SORT_KEYS.map(key => (
          <MenuItem key={key} selected={key === sort.key} onClick={() => chooseSort(key)}>
            <ListItemText>{t(USER_SORT_LABEL_KEYS[key])}</ListItemText>
            {key === sort.key && <DirectionIcon sx={{ ml: 2, fontSize: 18 }} />}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default UserSortMenu;
