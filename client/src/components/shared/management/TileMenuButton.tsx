import MoreVertIcon from '@mui/icons-material/MoreVert';
import { IconButton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { MouseEvent, ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface TileMenuProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  handleMenuClose: () => void;
}

interface TileMenuButtonProps {
  // Without it the dots are shown but do nothing, for a tile that is still loading.
  renderMenu?: (menu: TileMenuProps) => ReactNode;
}

const keepPressInsideMenu = (event: MouseEvent) => event.stopPropagation();

// Lyra-only for design approval: MyUI's MenuTriggerButton is outlined, the design shows bare dots.
const TileMenuButton = ({ renderMenu }: TileMenuButtonProps) => {
  const { t } = useTranslation('common');
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const openMenu = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const closeMenu = () => setAnchorEl(null);

  return (
    // Portaled menus still bubble React events to the clickable surface around the button.
    <Row onClick={keepPressInsideMenu} sx={{ flexShrink: 0, marginInlineStart: { xs: -1, md: 0 } }}>
      <IconButton
        onClick={openMenu}
        disabled={!renderMenu}
        aria-label={t('actions.more')}
        aria-haspopup="menu"
        sx={{ width: 44, height: 44, color: 'text.secondary' }}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>
      {renderMenu?.({ anchorEl, open: Boolean(anchorEl), handleMenuClose: closeMenu })}
    </Row>
  );
};

export default TileMenuButton;
