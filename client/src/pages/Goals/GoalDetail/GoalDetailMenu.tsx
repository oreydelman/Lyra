import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { MouseEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface GoalDetailMenuProps {
  onEdit: () => void;
  onDelete: () => void;
}

const GoalDetailMenu = ({ onEdit, onDelete }: GoalDetailMenuProps) => {
  const { t } = useTranslation('goals');
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const closeMenu = () => setMenuAnchor(null);
  const openMenu = (event: MouseEvent<HTMLElement>) => setMenuAnchor(event.currentTarget);

  useBackLayer(!!menuAnchor, closeMenu);

  const triggerEdit = () => {
    closeMenu();
    onEdit();
  };

  const triggerDelete = () => {
    closeMenu();
    onDelete();
  };

  return (
    <>
      <IconButton onClick={openMenu}>
        <MoreVertIcon />
      </IconButton>
      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu}>
        <MenuItem onClick={triggerEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('detail.menu.edit')}</ListItemText>
        </MenuItem>
        <MenuItem onClick={triggerDelete}>
          <ListItemIcon>
            <DeleteOutlineIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText sx={{ color: 'error.main' }}>{t('detail.menu.delete')}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

export default GoalDetailMenu;
