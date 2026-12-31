import { Button } from '@mui/material';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

interface ShowMoreMonthsProps {
  lastDay: string;
  showMoreMonths: () => void;
}

const ShowMoreMonths = ({ lastDay, showMoreMonths }: ShowMoreMonthsProps) => {
  const { t } = useTranslation('overview');
  const [first, second] = [1, 2].map(count =>
    dayjs(lastDay).startOf('month').add(count, 'month').format('MMMM')
  );

  return (
    <Button fullWidth onClick={showMoreMonths} sx={{ minHeight: 44, mt: 1 }}>
      {t('timeline.showMore', { first, second })}
    </Button>
  );
};

export default ShowMoreMonths;
