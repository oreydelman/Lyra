import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { useTranslation } from 'react-i18next';

import { formatLongDay } from '@/components/features/reconcile/formatDay';
import IconText from '@/components/shared/ui/IconText';

interface VerifiedStampProps {
  date: Date | string;
}

const VerifiedStamp = ({ date }: VerifiedStampProps) => {
  const { t, i18n } = useTranslation('reconcile');

  return (
    <IconText
      icon={<VerifiedUserOutlinedIcon sx={{ fontSize: '0.875rem' }} />}
      variant="caption"
      color="success.main"
      spacing={0.5}
    >
      {t('verified', { date: formatLongDay(date, i18n.language) })}
    </IconText>
  );
};

export default VerifiedStamp;
