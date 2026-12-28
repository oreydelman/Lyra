import { Box } from '@mui/material';
import { AddTile } from '@oreydelman/myui/ui';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ACCOUNT_TILE_MIN_HEIGHT } from '@/pages/Accounts/components/AccountTileLayout';
import { getAccountsGridStyle } from '@/pages/Accounts/components/styles';

interface AccountsGridProps {
  // Left out while loading: then nothing in the grid reacts yet.
  openCreateDialog?: () => void;
  children: ReactNode;
}

const AccountsGrid = ({ openCreateDialog, children }: AccountsGridProps) => {
  const { t } = useTranslation('accounts');

  return (
    <Box inert={!openCreateDialog} sx={getAccountsGridStyle()}>
      {children}
      <AddTile
        label={t('newAccount')}
        onClick={() => openCreateDialog?.()}
        sx={{ minHeight: ACCOUNT_TILE_MIN_HEIGHT }}
      />
    </Box>
  );
};

export default AccountsGrid;
