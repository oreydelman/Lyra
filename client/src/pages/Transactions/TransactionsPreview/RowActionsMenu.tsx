import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import { IconButton, type IconButtonProps } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ActionMenu, type ActionMenuItem } from '@oreydelman/myui/ui';
import { MouseEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface RowActionsMenuProps {
  items: ActionMenuItem[];
  // At the end of a card, where the dots line up with its padding.
  edge?: IconButtonProps['edge'];
}

const stopRowClick = (event: MouseEvent) => event.stopPropagation();

const RowActionsMenu = ({ items, edge }: RowActionsMenuProps) => {
  const { t } = useTranslation('transactions');
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const openActionsMenu = (event: MouseEvent<HTMLElement>) => setMenuAnchor(event.currentTarget);
  const closeActionsMenu = () => setMenuAnchor(null);

  return (
    // The menu is portalled but its clicks still bubble here, so the row never opens by accident.
    <Row alignItems="center" justifyContent="flex-end" onClick={stopRowClick}>
      <IconButton
        edge={edge}
        onClick={openActionsMenu}
        aria-label={t('rowActions.more')}
        // Extends the touch target to 44px without growing the button.
        sx={{ '&::after': { content: '""', position: 'absolute', inset: '-4px' } }}
      >
        <MoreHorizIcon fontSize="small" />
      </IconButton>
      <ActionMenu
        anchorEl={menuAnchor}
        open={!!menuAnchor}
        onClose={closeActionsMenu}
        items={items}
      />
    </Row>
  );
};

export default RowActionsMenu;
