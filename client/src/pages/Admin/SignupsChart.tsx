import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { formatSignupRange } from './formatSignupRange';
import SignupDayButton from './SignupDayButton';
import SignupDayDetail from './SignupDayDetail';
import { SignupDay } from './signupDays';
import SignupsChartLayout from './SignupsChartLayout';
import { useSignupWindow } from './useSignupWindow';

// Below this a single sign-up would fill the whole chart and look like a peak.
const MIN_SCALE = 3;

interface SignupsChartProps {
  days: SignupDay[];
}

const SignupsChart = ({ days: allDays }: SignupsChartProps) => {
  const { t } = useTranslation('admin');
  const { days, selectedDay, selectDay, showOlder, showNewer } = useSignupWindow(allDays);

  const todayKey = allDays[allDays.length - 1].key;
  const maxCount = Math.max(...days.map(day => day.names.length), MIN_SCALE);

  const formatFullDate = ({ key }: SignupDay) => {
    const date = dayjs(key).format(t('signups.fullDateFormat'));

    return key === todayKey ? t('signups.todayDate', { date }) : date;
  };

  return (
    <SignupsChartLayout
      range={formatSignupRange(t, days[0].key, days[days.length - 1].key, todayKey)}
      onShowOlder={showOlder}
      onShowNewer={showNewer}
      days={days.map((day, index) => (
        // A column stays in place when the days change, so its bar grows or shrinks to the new count.
        <SignupDayButton
          key={index}
          count={day.names.length}
          maxCount={maxCount}
          name={
            day.key === todayKey
              ? t('users.today')
              : dayjs(day.key).format(t('signups.dayNameFormat'))
          }
          date={dayjs(day.key).format(t('signups.shortDateFormat'))}
          description={t('signups.dayDescription', {
            day: formatFullDate(day),
            count: day.names.length,
          })}
          isSelected={day.key === selectedDay.key}
          onSelect={() => selectDay(day.key)}
        />
      ))}
      detail={
        <SignupDayDetail
          date={formatFullDate(selectedDay)}
          names={selectedDay.names}
          isToday={selectedDay.key === todayKey}
        />
      }
    />
  );
};

export default SignupsChart;
