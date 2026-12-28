import { Skeleton } from '@mui/material';

import { getPreviewFrameStyle } from '@/pages/Transactions/components/Attachments/styles';

const AttachmentPreviewSkeleton = ({ mime }: { mime: string }) => (
  <Skeleton variant="rounded" sx={getPreviewFrameStyle(mime)} />
);

export default AttachmentPreviewSkeleton;
