import { useNavBarCenter } from '@oreydelman/myui/shell';
import { Dayjs } from 'dayjs';

import MonthDateSelector from '@/components/shared/ui/MonthDateSelector';

export const useNavBarMonth = (value: Dayjs, onChange: (date: Dayjs) => void) => {
  useNavBarCenter(<MonthDateSelector value={value} onChange={onChange} />);
};
