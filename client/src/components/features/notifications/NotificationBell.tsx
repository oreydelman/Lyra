import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import { IconButton, Popover, useTheme } from '@mui/material';
import { AppDialog } from '@oreydelman/myui/dialogs';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { MouseEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

import BellBadges from '@/components/features/notifications/BellBadges';
import { countUnseenAnnouncements } from '@/components/features/notifications/countUnseenAnnouncements';
import NotificationPanel from '@/components/features/notifications/NotificationPanel';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useNotifications } from '@/hooks/entities/useNotifications';

const NotificationBell = () => {
  const { t } = useTranslation('notifications');
  const theme = useTheme();
  const isSmallScreen = useIsSmallScreen();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const { actions, updates, isLoading, isError, data, refetch } = useNotifications();

  const isOpen = !!anchor;
  const newFeatureCount = countUnseenAnnouncements(updates);
  const bellLabel = [
    t('bellLabel', { count: actions.length }),
    ...(newFeatureCount > 0 ? [t('newFeaturesLabel', { count: newFeatureCount })] : []),
  ].join(', ');
  // Popover positions are computed in script, so the RTL style plugin can't mirror them.
  const endSide = theme.direction === 'rtl' ? 'left' : 'right';

  const openPanel = (event: MouseEvent<HTMLElement>) => {
    setAnchor(event.currentTarget);
    refetch();
  };

  const closePanel = () => setAnchor(null);

  useBackLayer(isOpen && !isSmallScreen, closePanel);

  const panel = (
    <NotificationPanel
      actions={actions}
      updates={updates}
      isLoading={isLoading}
      hasFailed={isError && !data}
      retry={refetch}
      closePanel={closePanel}
    />
  );

  return (
    <>
      <IconButton
        onClick={openPanel}
        aria-label={bellLabel}
        sx={{ width: { xs: 36, md: 40 }, height: { xs: 36, md: 40 }, color: 'text.secondary' }}
      >
        <NotificationsNoneIcon fontSize="small" />
        <BellBadges newFeatureCount={newFeatureCount} actionCount={actions.length} />
      </IconButton>
      {isSmallScreen ? (
        <AppDialog isOpen={isOpen} closeDialog={closePanel} title={t('title')}>
          {panel}
        </AppDialog>
      ) : (
        <Popover
          open={isOpen}
          anchorEl={anchor}
          onClose={closePanel}
          anchorOrigin={{ vertical: 'bottom', horizontal: endSide }}
          transformOrigin={{ vertical: 'top', horizontal: endSide }}
          slotProps={{
            paper: { sx: { width: 360, overflow: 'hidden', p: 1.5, borderRadius: 3 } },
          }}
        >
          {panel}
        </Popover>
      )}
    </>
  );
};

export default NotificationBell;
