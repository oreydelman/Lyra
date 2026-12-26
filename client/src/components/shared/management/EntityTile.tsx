import { Box, BoxProps } from '@mui/material';
import { KeyboardEvent, ReactNode } from 'react';

import { getEntityTileStyle } from '@/components/shared/management/styles';

type EntityTileProps = Omit<BoxProps, 'onClick' | 'children'> & {
  // Without it the tile only holds its place, for a tile that is still loading.
  onClick?: () => void;
  isHighlighted?: boolean;
  children: ReactNode;
};

// Lyra-only for design approval: MyUI's ClickableCard has fixed padding that cannot fit these sizes.
const EntityTile = ({
  onClick,
  isHighlighted = false,
  children,
  sx,
  ...props
}: EntityTileProps) => {
  const openOnActivationKey = (event: KeyboardEvent) => {
    // Keys pressed on the menu inside the tile belong to the menu.
    if (event.target !== event.currentTarget) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick?.();
    }
  };

  return (
    <Box
      role={onClick && 'button'}
      tabIndex={onClick && 0}
      {...props}
      onClick={onClick}
      onKeyDown={onClick && openOnActivationKey}
      sx={[
        getEntityTileStyle({ isHighlighted, isClickable: !!onClick }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
};

export default EntityTile;
