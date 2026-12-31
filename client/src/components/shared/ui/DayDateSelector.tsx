import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { IconButton, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { Row } from '@oreydelman/myui/layout';
import { Dayjs } from 'dayjs';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface DaySelectorMobileProps {
  value: Dayjs;
  onChange: (newDate: Dayjs) => void;
  label?: string;
}

const flipIconForRtl = (theme: Theme) => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none');

const DaySelectorMobile = ({ value, onChange, label }: DaySelectorMobileProps) => {
  const { t } = useTranslation('a11y');
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  const handlePrevDay = () => onChange(value.subtract(1, 'day').startOf('day'));
  const handleNextDay = () => onChange(value.add(1, 'day').startOf('day'));

  return (
    <Row
      alignItems="center"
      spacing={0.5}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '20px',
        px: 1,
        py: 0.25,
        width: 'fit-content',
        '&:has([data-day-trigger]:hover)': { backgroundColor: 'action.hover' },
      }}
    >
      <IconButton onClick={handlePrevDay} aria-label={t('previousDay')} size="small" color="primary">
        <ArrowBackIosNewIcon fontSize="small" sx={{ transform: flipIconForRtl }} />
      </IconButton>

      <Row
        alignItems="center"
        spacing={0.75}
        data-day-trigger
        sx={{ cursor: 'pointer', alignSelf: 'stretch', px: 0.5 }}
        onClick={() => setOpen(true)}
        ref={anchorRef}
      >
        <CalendarTodayIcon sx={{ fontSize: '13px', color: 'action.active' }} />

        {label && (
          <Typography variant="body2" color="text.secondary" noWrap>
            {label}
          </Typography>
        )}
        <Typography variant="body1" fontWeight={600}>
          {value.format('DD/MM/YYYY')}
        </Typography>
      </Row>

      {/* A sibling of the opener, so taps inside the calendar don't bubble back to it and reopen it. */}
      <DesktopDatePicker
        value={value}
        onChange={date => {
          if (date) onChange(date.startOf('day'));
          setOpen(false);
        }}
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{
          textField: { sx: { display: 'none' } },
          popper: {
            anchorEl: () => anchorRef.current as HTMLElement,
            disablePortal: false,
          },
        }}
      />

      <IconButton onClick={handleNextDay} aria-label={t('nextDay')} size="small" color="primary">
        <ArrowForwardIosIcon fontSize="small" sx={{ transform: flipIconForRtl }} />
      </IconButton>
    </Row>
  );
};

export default DaySelectorMobile;
