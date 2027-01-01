import { getWrapSeason } from '@lyra/shared';
import { Portal } from '@mui/material';
import { useNavBarActions } from '@oreydelman/myui/shell';
import { useCallback, useState } from 'react';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useYearWrap } from '@/hooks/entities/useYearWrap';
import SheetContent from '@/pages/Overview/YearWrapSheet/SheetContent';
import {
  isSheetDue,
  saveSheetDismissed,
  saveSheetShown,
} from '@/pages/Overview/YearWrapSheet/sheetStorage';
import { useTimedSheet } from '@/pages/Overview/YearWrapSheet/useTimedSheet';
import { getIsraelToday } from '@/utils/israelToday';

/** Hangs from the top bar: beside the title on wide screens, over the whole bar on phones. */
const YearWrapSheet = () => {
  const isSmallScreen = useIsSmallScreen();
  const [today] = useState(getIsraelToday);
  const { year, isAnnounced } = getWrapSeason(today);
  const [isDue] = useState(() => isAnnounced && isSheetDue(year, today));
  const { data } = useYearWrap(year, isDue);
  const reportShown = useCallback(() => saveSheetShown(today), [today]);
  const { isOpen, close, setIsHeld } = useTimedSheet(isDue && !!data, reportShown);

  const dismiss = () => {
    saveSheetDismissed(year);
    close();
  };

  const sheet = isDue && data && (
    <SheetContent
      year={year}
      isReady={data.wrap.kind === 'ready'}
      isOpen={isOpen}
      close={close}
      dismiss={dismiss}
      setIsHeld={setIsHeld}
    />
  );

  useNavBarActions(isSmallScreen ? null : sheet);

  return isSmallScreen && sheet ? <Portal>{sheet}</Portal> : null;
};

export default YearWrapSheet;
