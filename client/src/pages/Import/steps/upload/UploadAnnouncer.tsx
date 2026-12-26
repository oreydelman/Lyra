import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';

interface UploadAnnouncerProps {
  status: string;
  alert: string;
}

// Both regions stay mounted: a screen reader misses text in a region that appears with it.
const UploadAnnouncer = ({ status, alert }: UploadAnnouncerProps) => (
  <>
    <Box role="status" sx={visuallyHidden}>
      {status}
    </Box>
    <Box role="alert" sx={visuallyHidden}>
      {alert}
    </Box>
  </>
);

export default UploadAnnouncer;
