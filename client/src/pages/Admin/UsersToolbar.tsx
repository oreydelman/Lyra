import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import { Button, IconButton, InputAdornment, TextField } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getQuietButtonStyle, getSearchFieldStyle } from './styles';

interface UsersToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  premiumCount?: number;
  isPremiumOnly?: boolean;
  onTogglePremiumOnly?: () => void;
  sortMenu?: ReactNode;
}

// Not TextInput: it belongs to a form, and this search filters the list as you type.
const UsersToolbar = ({
  search = '',
  onSearchChange,
  premiumCount,
  isPremiumOnly = false,
  onTogglePremiumOnly,
  sortMenu,
}: UsersToolbarProps) => {
  const { t } = useTranslation('admin');

  return (
    <Row alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
      <TextField
        size="small"
        placeholder={t('allUsers.searchPlaceholder')}
        value={search}
        onChange={event => onSearchChange?.(event.target.value)}
        slotProps={{
          htmlInput: { 'aria-label': t('allUsers.searchPlaceholder'), inputMode: 'search' },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: search && (
              <InputAdornment position="end">
                <IconButton
                  edge="end"
                  aria-label={t('allUsers.clearSearch')}
                  onClick={() => onSearchChange?.('')}
                  sx={{ width: 44, height: 44 }}
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
        sx={getSearchFieldStyle()}
      />
      {sortMenu}
      <Button
        variant="outlined"
        color={isPremiumOnly ? 'primary' : 'inherit'}
        aria-pressed={isPremiumOnly}
        sx={getQuietButtonStyle(isPremiumOnly)}
        onClick={onTogglePremiumOnly}
      >
        {t('allUsers.premiumFilter', { count: premiumCount ?? '…' })}
      </Button>
    </Row>
  );
};

export default UsersToolbar;
