import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import EntityTile from '@/components/shared/management/EntityTile';

export const ACCOUNT_BALANCE_TEXT = {
  fontWeight: 800,
  sx: { fontSize: { xs: '1rem', md: '1.125rem' } },
};

export const ACCOUNT_TILE_MIN_HEIGHT = 112;

interface AccountTileLayoutProps {
  avatar: ReactNode;
  institution: ReactNode;
  menu: ReactNode;
  name: ReactNode;
  badges?: ReactNode;
  balance: ReactNode;
  checkpointDate?: ReactNode;
  balanceHint?: string;
  isHighlighted?: boolean;
  onClick?: () => void;
}

const AccountTileLayout = ({
  avatar,
  institution,
  menu,
  name,
  badges,
  balance,
  checkpointDate,
  balanceHint,
  isHighlighted,
  onClick,
}: AccountTileLayoutProps) => (
  <EntityTile
    isHighlighted={isHighlighted}
    onClick={onClick}
    sx={{ minHeight: ACCOUNT_TILE_MIN_HEIGHT, px: { xs: 1.25, md: 1.5 }, pt: 0.5, pb: 1.5 }}
  >
    <Column justifyContent="space-between" spacing={0.5} sx={{ height: '100%', minWidth: 0 }}>
      <Row alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
        {avatar}
        <Typography
          variant="caption"
          color="text.secondary"
          component="div"
          noWrap
          sx={{ flex: 1, minWidth: 0 }}
        >
          {institution}
        </Typography>
        <Row sx={{ marginInlineEnd: -1 }}>{menu}</Row>
      </Row>
      <Column spacing={0.5} sx={{ minWidth: 0 }}>
        {/* The height of a badge, so tiles with and without one are equally tall. */}
        <Row alignItems="center" spacing={0.75} sx={{ minWidth: 0, minHeight: 22 }}>
          <Typography
            fontWeight={600}
            component="div"
            noWrap
            sx={{ fontSize: { xs: '0.875rem', md: '0.9375rem' } }}
          >
            {name}
          </Typography>
          {badges}
        </Row>
        <Row
          alignItems="baseline"
          justifyContent="space-between"
          title={balanceHint}
          sx={{ flexWrap: 'wrap', columnGap: 0.75 }}
        >
          {balance}
          {checkpointDate && (
            <Typography
              color="text.secondary"
              component="div"
              noWrap
              sx={{ fontSize: '0.6875rem' }}
            >
              {checkpointDate}
            </Typography>
          )}
        </Row>
      </Column>
    </Column>
  </EntityTile>
);

export default AccountTileLayout;
