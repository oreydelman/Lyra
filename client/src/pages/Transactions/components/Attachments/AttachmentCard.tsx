import CloseIcon from '@mui/icons-material/Close';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import { CircularProgress, IconButton, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import { AttachmentItem } from '@/pages/Transactions/components/Attachments/attachmentItems';
import { formatFileSize } from '@/utils/attachments';

interface AttachmentCardProps {
  item: AttachmentItem;
  openPreview: () => void;
  removeItem: () => void;
  retryItem: () => void;
}

const getTypeLabel = (mime: string) => (mime === 'application/pdf' ? 'PDF' : 'IMG');

const AttachmentCard = ({ item, openPreview, removeItem, retryItem }: AttachmentCardProps) => {
  const { t } = useTranslation('transactions');
  const isImage = item.mime.startsWith('image/');
  const isUploaded = item.status === 'uploaded';
  const isFailed = item.status === 'failed';
  const isWorking = item.status === 'uploading' || item.status === 'removing';
  const TypeIcon = isImage ? ImageOutlinedIcon : DescriptionOutlinedIcon;

  return (
    <Paper
      variant="outlined"
      sx={{ px: 1.5, py: 1, cursor: isUploaded ? 'pointer' : 'default' }}
      onClick={isUploaded ? openPreview : undefined}
    >
      <Row alignItems="center" spacing={1.5}>
        <TypeIcon sx={{ color: 'text.secondary', flexShrink: 0 }} />
        <Column sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="body2" noWrap>
            {item.name}
          </Typography>
          <Typography variant="caption" color={isFailed ? 'error' : 'text.secondary'}>
            {isFailed
              ? t('attachments.card.failed')
              : `${getTypeLabel(item.mime)} · ${formatFileSize(item.size)}`}
          </Typography>
        </Column>
        {isWorking && <CircularProgress size={20} />}
        {isFailed && (
          <IconButton size="small" aria-label={t('attachments.card.retry')} onClick={retryItem}>
            <RefreshIcon fontSize="small" />
          </IconButton>
        )}
        {!isWorking && (
          <IconButton
            size="small"
            aria-label={t('attachments.card.remove')}
            onClick={event => {
              event.stopPropagation();
              removeItem();
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </Row>
    </Paper>
  );
};

export default AttachmentCard;
