import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import SignupsArrowButton from './SignupsArrowButton';

interface SignupsChartLayoutProps {
  range: ReactNode;
  days: ReactNode;
  detail: ReactNode;
  onShowOlder?: () => void;
  onShowNewer?: () => void;
}

// Days run from left to right in Hebrew too, so today is always at the right end.
const SignupsChartLayout = ({
  range,
  days,
  detail,
  onShowOlder,
  onShowNewer,
}: SignupsChartLayoutProps) => {
  const { t } = useTranslation('admin');

  return (
    <Column sx={{ flex: 1, minWidth: 0 }}>
      <Row dir="ltr" alignItems="center" justifyContent="space-between">
        <SignupsArrowButton direction="older" onClick={onShowOlder} />
        <Typography
          component="div"
          dir="auto"
          aria-live="polite"
          sx={{ fontSize: 16, fontWeight: 700 }}
        >
          {range}
        </Typography>
        <SignupsArrowButton direction="newer" onClick={onShowNewer} />
      </Row>
      <Row dir="ltr" role="group" aria-label={t('signups.chartLabel')} sx={{ mt: 1 }}>
        {days}
      </Row>
      {detail}
    </Column>
  );
};

export default SignupsChartLayout;
