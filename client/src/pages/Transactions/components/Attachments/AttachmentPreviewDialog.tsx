import DownloadIcon from '@mui/icons-material/Download';
import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { AppDialog, type BaseDialogProps } from '@oreydelman/myui/dialogs';
import { Column } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import AttachmentPreviewContent from '@/pages/Transactions/components/Attachments/AttachmentPreviewContent';
import AttachmentPreviewNav from '@/pages/Transactions/components/Attachments/AttachmentPreviewNav';
import AttachmentPreviewSkeleton from '@/pages/Transactions/components/Attachments/AttachmentPreviewSkeleton';
import { useAttachmentBlobUrl } from '@/pages/Transactions/components/Attachments/useAttachmentBlobUrl';
import { downloadBlob } from '@/utils/attachments';

interface PreviewableFile {
  fileId: string;
  name: string;
  mime: string;
}

interface AttachmentPreviewDialogProps extends BaseDialogProps {
  transactionId: string;
  attachments: PreviewableFile[];
  initialFileId?: string;
}

const AttachmentPreviewDialog = ({
  isOpen,
  closeDialog,
  transactionId,
  attachments,
  initialFileId,
}: AttachmentPreviewDialogProps) => {
  const { t } = useTranslation('transactions');
  const [selectedFileId, setSelectedFileId] = useState(initialFileId ?? attachments[0]?.fileId);
  const selectedIndex = Math.max(
    attachments.findIndex(file => file.fileId === selectedFileId),
    0
  );
  const selected = attachments[selectedIndex];
  const { url, blob, isLoading, isError, refetch } = useAttachmentBlobUrl(
    transactionId,
    selected?.fileId ?? '',
    isOpen && !!selected
  );

  const showPrevious = () => setSelectedFileId(attachments[selectedIndex - 1]?.fileId);
  const showNext = () => setSelectedFileId(attachments[selectedIndex + 1]?.fileId);

  const downloadSelected = () => {
    if (blob && selected) {
      downloadBlob(blob, selected.name);
    }
  };

  const renderBody = () => {
    if (isError) {
      return (
        <Column alignItems="center" spacing={1.5} sx={{ py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            {t('attachments.preview.loadError')}
          </Typography>
          <Button variant="outlined" onClick={() => refetch()}>
            {t('attachments.preview.retry')}
          </Button>
        </Column>
      );
    }

    if (isLoading || !url || !blob || !selected) {
      return <AttachmentPreviewSkeleton mime={selected?.mime ?? ''} />;
    }

    return (
      <AttachmentPreviewContent url={url} blob={blob} mime={selected.mime} name={selected.name} />
    );
  };

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={attachments.length > 1 ? '' : (selected?.name ?? '')}
      maxWidth="md"
      fullWidth
    >
      <DialogContent sx={{ pt: 1 }}>
        <Column spacing={1.5}>
          {attachments.length > 1 && selected && (
            <AttachmentPreviewNav
              name={selected.name}
              position={selectedIndex + 1}
              total={attachments.length}
              showPrevious={showPrevious}
              showNext={showNext}
            />
          )}
          {renderBody()}
        </Column>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={closeDialog}>
          {t('attachments.preview.close')}
        </Button>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          disabled={!blob}
          onClick={downloadSelected}
        >
          {t('attachments.preview.download')}
        </Button>
      </DialogActions>
    </AppDialog>
  );
};

export default AttachmentPreviewDialog;
