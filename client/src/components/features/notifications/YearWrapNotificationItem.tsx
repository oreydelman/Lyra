import { getYearWrapSeenId } from '@lyra/shared';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import NotificationRow from '@/components/features/notifications/NotificationRow';
import { getAnnouncementIconStyle } from '@/components/features/notifications/styles';
import { useMarkAnnouncementSeen } from '@/hooks/entities/useMarkAnnouncementSeen';
import { useOpenYearWrap } from '@/providers/YearWrapProvider';
import { NotificationItemProps } from '@/types/Notification';

const YearWrapNotificationItem = ({
  notification,
  closePanel,
}: NotificationItemProps<'yearWrap'>) => {
  const { t } = useTranslation('yearWrap');
  const markAnnouncementSeen = useMarkAnnouncementSeen();
  const openYearWrap = useOpenYearWrap();
  const { year } = notification.data;

  const openFromBell = async () => {
    markAnnouncementSeen(getYearWrapSeenId(year));
    await openYearWrap(year, 'bell');
    closePanel();
  };

  return (
    <NotificationRow
      icon={
        <Row sx={getAnnouncementIconStyle()}>
          <BarChartRoundedIcon fontSize="medium" />
        </Row>
      }
      title={t('app.bellTitle', { year })}
      detail={t('app.bellDetail')}
      onOpen={openFromBell}
    />
  );
};

export default YearWrapNotificationItem;
