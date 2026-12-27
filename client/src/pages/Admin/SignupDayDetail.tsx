import { Typography } from '@mui/material';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

const MAX_NAMES = 8;

interface SignupDayDetailProps {
  dayLabel: string;
  names: string[];
  isToday: boolean;
}

const SignupDayDetail = ({ dayLabel, names, isToday }: SignupDayDetailProps) => {
  const { t } = useTranslation('admin');
  const hiddenNameCount = names.length - MAX_NAMES;

  return (
    <Typography variant="body2" color="text.secondary" aria-live="polite">
      {`${dayLabel}: `}
      {names.length === 0 && t(isToday ? 'signups.noneToday' : 'signups.none')}
      <Typography component="span" variant="body2" color="text.primary" fontWeight={600}>
        {names.slice(0, MAX_NAMES).map((name, index) => (
          <Fragment key={`${name}-${index}`}>
            {index > 0 && ', '}
            <bdi>{name}</bdi>
          </Fragment>
        ))}
      </Typography>
      {hiddenNameCount > 0 && ` ${t('signups.moreNames', { count: hiddenNameCount })}`}
    </Typography>
  );
};

export default SignupDayDetail;
