import { Column, Row } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import SignupDayBar from './SignupDayBar';
import SignupDayDetail from './SignupDayDetail';
import { SignupDay } from './signupDays';
import { getSignupsRowStyle } from './styles';

// Below this a single sign-up would fill the whole chart and look like a peak.
const MIN_SCALE = 3;
const PHONE_LABEL_INTERVAL = 3;

interface SignupsChartProps {
  days: SignupDay[];
}

const SignupsChart = ({ days }: SignupsChartProps) => {
  const { t } = useTranslation('admin');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const today = days[days.length - 1];
  const selectedDay = days.find(day => day.key === selectedKey) ?? today;
  const maxCount = Math.max(...days.map(day => day.names.length), MIN_SCALE);

  const formatDay = (day: SignupDay) =>
    day.key === today.key ? t('users.today') : dayjs(day.key).format(t('signups.dateFormat'));

  return (
    <Column spacing={1} sx={{ flex: 1, minWidth: 0 }}>
      <Row role="group" aria-label={t('signups.chartLabel')} sx={getSignupsRowStyle()}>
        {days.map((day, index) => (
          <SignupDayBar
            key={day.key}
            count={day.names.length}
            maxCount={maxCount}
            label={day.key === today.key ? t('users.today') : dayjs(day.key).format('D')}
            isLabelHiddenOnPhone={(days.length - 1 - index) % PHONE_LABEL_INTERVAL !== 0}
            description={t('signups.dayDescription', {
              day: formatDay(day),
              count: day.names.length,
            })}
            isSelected={day.key === selectedDay.key}
            isToday={day.key === today.key}
            onSelect={() => setSelectedKey(day.key)}
          />
        ))}
      </Row>
      <SignupDayDetail
        dayLabel={formatDay(selectedDay)}
        names={selectedDay.names}
        isToday={selectedDay.key === today.key}
      />
    </Column>
  );
};

export default SignupsChart;
