import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { formatLongDay } from '@/components/features/reconcile/formatDay';
import Note from '@/components/features/reconcile/Note';

interface UploadRangeProps {
  checkpointDate: string | null;
}

// The dates to upload are what people get wrong, so they lead the step instead of the drop zone.
const UploadRange = ({ checkpointDate }: UploadRangeProps) => {
  const { t, i18n } = useTranslation('reconcile');

  if (!checkpointDate) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('upload.hint')}
      </Typography>
    );
  }

  return (
    <Note
      icon={<EventAvailableOutlinedIcon />}
      title={t('upload.range.title', { date: formatLongDay(checkpointDate, i18n.language) })}
    >
      {t('upload.range.hint')}
    </Note>
  );
};

export default UploadRange;
