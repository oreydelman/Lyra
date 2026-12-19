import { AnnouncementId } from '@lyra/shared';
import { Box } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import {
  ANNOUNCEMENT_ART,
  ANNOUNCEMENT_ICONS,
} from '@/components/features/notifications/announcementIcons';
import { getAnnouncementIconStyle } from '@/components/features/notifications/styles';

const AnnouncementIcon = ({ announcementId }: { announcementId: AnnouncementId }) => {
  const art = ANNOUNCEMENT_ART[announcementId];

  if (art) {
    return (
      <Row sx={getAnnouncementIconStyle()}>
        <Box
          component="img"
          src={art}
          alt=""
          sx={{ width: 34, height: 34, objectFit: 'contain' }}
        />
      </Row>
    );
  }

  const Icon = ANNOUNCEMENT_ICONS[announcementId];

  return (
    <Row sx={getAnnouncementIconStyle()}>
      <Icon fontSize="medium" />
    </Row>
  );
};

export default AnnouncementIcon;
