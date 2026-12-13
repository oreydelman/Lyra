import { AttachmentDto } from '@lyra/shared';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { Box, IconButton, Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useOpen } from '@/hooks/common/useOpen';
import AttachmentPreviewDialog from '@/pages/Transactions/components/Attachments/AttachmentPreviewDialog';

interface TransactionAttachmentIconProps {
  transactionId: string;
  attachments: AttachmentDto[];
}

const TransactionAttachmentIcon = ({
  transactionId,
  attachments,
}: TransactionAttachmentIconProps) => {
  const { t } = useTranslation('transactions');
  const isSmallScreen = useIsSmallScreen();
  const [isPreviewOpen, openPreview, closePreview] = useOpen();
  const openFilesLabel = t('attachments.openFiles', { count: attachments.length });

  // Dialogs render in a portal but React still bubbles their clicks to the row, which would open the edit sheet.
  return (
    <Box
      component="span"
      sx={{ display: 'inline-flex' }}
      onClick={event => event.stopPropagation()}
    >
      <Tooltip title={openFilesLabel}>
        <IconButton
          aria-label={openFilesLabel}
          sx={{
            p: 0.5,
            my: -0.5,
            color: 'text.secondary',
            opacity: 0.6,
            transition: theme => theme.transitions.create(['opacity', 'color', 'background-color']),
            '&:hover, &:focus-visible': {
              color: 'primary.main',
              bgcolor: 'action.selected',
              opacity: 1,
            },
            '&::after': { content: '""', position: 'absolute', inset: -10 },
          }}
          onClick={openPreview}
        >
          <AttachFileIcon sx={{ fontSize: isSmallScreen ? 16 : 19, transform: 'rotate(45deg)' }} />
        </IconButton>
      </Tooltip>
      {isPreviewOpen && (
        <AttachmentPreviewDialog
          isOpen
          closeDialog={closePreview}
          transactionId={transactionId}
          attachments={attachments}
        />
      )}
    </Box>
  );
};

export default TransactionAttachmentIcon;
