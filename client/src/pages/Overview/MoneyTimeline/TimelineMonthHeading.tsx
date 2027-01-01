import { Typography } from '@mui/material';
import dayjs from 'dayjs';

const TimelineMonthHeading = ({ month }: { month: string }) => (
  <Typography
    component="h4"
    variant="body2"
    fontSize="0.8125rem"
    fontWeight={600}
    color="text.secondary"
    sx={{ gridColumn: '1 / -1', px: 0.5, pt: { xs: 1.75, md: 1 }, pb: { xs: 0.5, md: 0.25 } }}
  >
    {dayjs(month).format('MMMM')}
  </Typography>
);

export default TimelineMonthHeading;
