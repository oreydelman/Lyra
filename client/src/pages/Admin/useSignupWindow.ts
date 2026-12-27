import { useState } from 'react';

import { getSignupWindow, SignupDay } from './signupDays';
import { useSignupWindowSize } from './useSignupWindowSize';

export const useSignupWindow = (allDays: SignupDay[]) => {
  const size = useSignupWindowSize();
  const [daysBack, setDaysBack] = useState(0);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const { days, hasOlder } = getSignupWindow(allDays, size, daysBack);
  const selectedDay = days.find(day => day.key === selectedKey) ?? days[days.length - 1];

  const moveTo = (nextDaysBack: number) => {
    setDaysBack(Math.max(nextDaysBack, 0));
    setSelectedKey(null);
  };

  return {
    days,
    selectedDay,
    selectDay: setSelectedKey,
    showOlder: hasOlder ? () => moveTo(daysBack + size) : undefined,
    showNewer: daysBack > 0 ? () => moveTo(daysBack - size) : undefined,
  };
};
