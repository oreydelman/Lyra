import { TransactionFormValues } from '@lyra/shared';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { Typography } from '@mui/material';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { Row } from '@oreydelman/myui/layout';
import dayjs, { Dayjs } from 'dayjs';
import { useEffect, useRef, useState } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { MAX_SELECTABLE_DATE, MIN_SELECTABLE_DATE } from '@/constants/dateRange';

const pillSx = {
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '20px',
  px: 1.5,
  py: 0.5,
  cursor: 'pointer',
  '&:hover': { backgroundColor: 'action.hover' },
};

const RecurringDatePills = () => {
  const { t } = useTranslation('transactions');
  const { control, setValue, getValues } = useFormContext<TransactionFormValues>();
  const [startOpen, setStartOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const startRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [startDate, endDate] = useWatch({ control, name: ['startDate', 'endDate'] });
  const earliestEndDate = startDate ? dayjs(startDate) : MIN_SELECTABLE_DATE;
  const latestStartDate = endDate ? dayjs(endDate) : MAX_SELECTABLE_DATE;

  useEffect(() => {
    if (!getValues('startDate')) {
      setValue('startDate', dayjs().format('YYYY-MM-DD'));
    }
  }, []);

  return (
    <Row alignItems="center" justifyContent="center" spacing={1}>
      <Controller
        name="startDate"
        control={control}
        render={({ field, fieldState }) => {
          const value = field.value ? dayjs(field.value) : null;

          return (
            <>
              <Row
                alignItems="center"
                spacing={0.5}
                ref={startRef}
                sx={{
                  ...pillSx,
                  borderColor: fieldState.error ? 'error.main' : 'divider',
                }}
                onClick={() => setStartOpen(true)}
              >
                <CalendarTodayIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color={value ? 'text.primary' : 'text.disabled'}
                >
                  {value ? value.format('DD/MM/YYYY') : t('fields.startDate')}
                </Typography>
              </Row>
              <DesktopDatePicker
                value={value}
                onChange={(date: Dayjs | null) => {
                  field.onChange(date ? date.format('YYYY-MM-DD') : '');
                  setStartOpen(false);
                }}
                open={startOpen}
                maxDate={latestStartDate}
                onClose={() => setStartOpen(false)}
                slotProps={{
                  textField: { sx: { display: 'none' } },
                  popper: {
                    anchorEl: () => startRef.current as HTMLElement,
                    disablePortal: false,
                  },
                }}
              />
            </>
          );
        }}
      />

      <ArrowForwardIcon
        sx={{
          color: 'text.disabled',
          fontSize: 16,
          transform: theme => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none'),
        }}
      />

      <Controller
        name="endDate"
        control={control}
        render={({ field }) => {
          const value = field.value ? dayjs(field.value) : null;

          return (
            <>
              <Row
                alignItems="center"
                spacing={0.5}
                ref={endRef}
                sx={pillSx}
                onClick={() => setEndOpen(true)}
              >
                <CalendarTodayIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color={value ? 'text.primary' : 'text.disabled'}
                >
                  {value ? value.format('DD/MM/YYYY') : t('fields.endDate')}
                </Typography>
              </Row>
              <DesktopDatePicker
                value={value}
                onChange={(date: Dayjs | null) => {
                  field.onChange(date ? date.format('YYYY-MM-DD') : '');
                  setEndOpen(false);
                }}
                open={endOpen}
                minDate={earliestEndDate}
                onClose={() => setEndOpen(false)}
                slotProps={{
                  textField: { sx: { display: 'none' } },
                  popper: {
                    anchorEl: () => endRef.current as HTMLElement,
                    disablePortal: false,
                  },
                }}
              />
            </>
          );
        }}
      />
    </Row>
  );
};

export default RecurringDatePills;
