import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import { getSignupDetailStyle } from './styles';

const MAX_NAMES = 8;

interface SignupDayDetailProps {
  date: string;
  names: string[];
  isToday: boolean;
}

const SignupDayDetail = ({ date, names, isToday }: SignupDayDetailProps) => {
  const { t } = useTranslation('admin');
  const hiddenNameCount = names.length - MAX_NAMES;

  return (
    <Row aria-live="polite" sx={getSignupDetailStyle()}>
      <Typography component="span" sx={{ fontSize: 15, color: 'text.secondary' }}>
        {date}
      </Typography>
      {names.length === 0 ? (
        <Typography component="span" sx={{ fontSize: 15, color: 'text.secondary' }}>
          {t(isToday ? 'signups.noneToday' : 'signups.none')}
        </Typography>
      ) : (
        <Typography component="span" sx={{ fontSize: 15, fontWeight: 700 }}>
          {names.slice(0, MAX_NAMES).map((name, index) => (
            <Fragment key={`${name}-${index}`}>
              {index > 0 && ', '}
              <bdi>{name}</bdi>
            </Fragment>
          ))}
          {hiddenNameCount > 0 && ` ${t('signups.moreNames', { count: hiddenNameCount })}`}
        </Typography>
      )}
    </Row>
  );
};

export default SignupDayDetail;
