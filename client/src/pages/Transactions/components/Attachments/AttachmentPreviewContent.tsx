import { Box } from '@mui/material';

import AttachmentPdfFirstPage from '@/pages/Transactions/components/Attachments/AttachmentPdfFirstPage';
import { getPreviewFrameStyle } from '@/pages/Transactions/components/Attachments/styles';
import { isPdfShownAsFirstPage } from '@/utils/device';

interface AttachmentPreviewContentProps {
  url: string;
  blob: Blob;
  mime: string;
  name: string;
}

const AttachmentPreviewContent = ({ url, blob, mime, name }: AttachmentPreviewContentProps) => {
  if (isPdfShownAsFirstPage(mime)) {
    return <AttachmentPdfFirstPage blob={blob} name={name} />;
  }

  if (mime === 'application/pdf') {
    return <Box component="iframe" src={url} title={name} sx={getPreviewFrameStyle(mime)} />;
  }

  return (
    <Box
      component="img"
      src={url}
      alt={name}
      sx={{ width: '100%', maxHeight: '60vh', objectFit: 'contain', borderRadius: 1 }}
    />
  );
};

export default AttachmentPreviewContent;
