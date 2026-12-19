import { MonthSelector } from '@oreydelman/myui/date';
import { useNavBarCenter } from '@oreydelman/myui/shell';
import { Dayjs } from 'dayjs';

import { MAX_SELECTABLE_DATE, MIN_SELECTABLE_DATE } from '@/constants/dateRange';
import { useMonthLabels } from '@/hooks/common/useMonthsLabels';

export const useNavBarMonth = (value: Dayjs, onChange: (date: Dayjs) => void) => {
  const monthLabels = useMonthLabels();

  useNavBarCenter(
    <MonthSelector
      value={value}
      onChange={onChange}
      minDate={MIN_SELECTABLE_DATE}
      maxDate={MAX_SELECTABLE_DATE}
      formatLabel={month => `${monthLabels[month.month()]} ${month.year()}`}
      formatMonthName={month => monthLabels[month.month()]}
    />
  );
};
