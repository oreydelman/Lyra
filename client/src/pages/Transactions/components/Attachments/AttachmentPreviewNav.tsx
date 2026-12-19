import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { IconButton, Typography, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';


interface AttachmentPreviewNavProps {
  name: string;
  position: number;
  total: number;
  showPrevious: () => void;
  showNext: () => void;
}

const AttachmentPreviewNav = ({
  name,
  position,
  total,
  showPrevious,
  showNext,
}: AttachmentPreviewNavProps) => {
  const { t } = useTranslation('transactions');
  const isRtl = useTheme().direction === 'rtl';
  const PreviousIcon = isRtl ? ChevronRightIcon : ChevronLeftIcon;
  const NextIcon = isRtl ? ChevronLeftIcon : ChevronRightIcon;

  return (
    <Row alignItems="center" justifyContent="space-between">
      <IconButton
        aria-label={t('attachments.preview.previous')}
        disabled={position === 1}
        onClick={showPrevious}
      >
        <PreviousIcon />
      </IconButton>
      <Column alignItems="center" sx={{ minWidth: 0, flex: 1, px: 1 }}>
        <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: '100%' }}>
          {name}
        </Typography>
        <Typography variant="caption" color="text.secondary" dir="ltr">
          {position}/{total}
        </Typography>
      </Column>
      <IconButton
        aria-label={t('attachments.preview.next')}
        disabled={position === total}
        onClick={showNext}
      >
        <NextIcon />
      </IconButton>
    </Row>
  );
};

export default AttachmentPreviewNav;
