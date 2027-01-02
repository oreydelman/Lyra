import AddIcon from '@mui/icons-material/Add';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import { ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { Row } from '@oreydelman/myui/layout';
import { ChangeEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useHasTouchCamera } from '@/hooks/common/useHasTouchCamera';
import { ATTACHMENT_ACCEPT } from '@/utils/attachments';

interface AttachmentSourceMenuProps {
  addFiles: (files: File[]) => void;
}

const AttachmentSourceMenu = ({ addFiles }: AttachmentSourceMenuProps) => {
  const { t } = useTranslation('transactions');
  const hasTouchCamera = useHasTouchCamera();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const closeMenu = () => setAnchor(null);

  useBackLayer(!!anchor, closeMenu);

  const pickFromFiles = () => {
    closeMenu();
    fileInputRef.current?.click();
  };

  const pickFromCamera = () => {
    closeMenu();
    cameraInputRef.current?.click();
  };

  const openSourceChoice = (event: React.MouseEvent<HTMLElement>) => {
    if (hasTouchCamera) {
      setAnchor(event.currentTarget);

      return;
    }

    pickFromFiles();
  };

  const receiveFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // Cleared so picking the same file again after removing it still fires a change event.
    event.target.value = '';

    if (files.length > 0) {
      addFiles(files);
    }
  };

  return (
    <>
      <Row
        alignItems="center"
        spacing={0.5}
        sx={{ cursor: 'pointer', width: 'fit-content' }}
        onClick={openSourceChoice}
      >
        <AddIcon fontSize="small" sx={{ color: 'text.secondary' }} />
        <Typography variant="body2" color="text.secondary">
          {t('attachments.add')}
        </Typography>
      </Row>
      <Menu anchorEl={anchor} open={!!anchor} onClose={closeMenu}>
        <MenuItem onClick={pickFromCamera}>
          <ListItemIcon>
            <CameraAltOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('attachments.takePhoto')}</ListItemText>
        </MenuItem>
        <MenuItem onClick={pickFromFiles}>
          <ListItemIcon>
            <FolderOpenOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('attachments.chooseFile')}</ListItemText>
        </MenuItem>
      </Menu>
      <input
        ref={fileInputRef}
        type="file"
        hidden
        multiple
        accept={ATTACHMENT_ACCEPT}
        onChange={receiveFiles}
      />
      <input
        ref={cameraInputRef}
        type="file"
        hidden
        accept="image/*"
        capture="environment"
        onChange={receiveFiles}
      />
    </>
  );
};

export default AttachmentSourceMenu;
