import { TransactionFormValues } from '@lyra/shared';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { ButtonBase, FormHelperText, Typography } from '@mui/material';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { Column } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { getEndDateFieldStyle } from '@/pages/Transactions/components/TransactionForm/styles';

interface EndDateFieldProps {
  // An end that was already saved is never an error, even when an old one looks too early.
  savedEndDate?: string;
}

// Not MyUI: its date field opens a dialog on phones and has no choice for "no end".
const EndDateField = ({ savedEndDate }: EndDateFieldProps) => {
  const { t } = useTranslation('transactions');
  const { t: tCommon } = useTranslation('common');
  const { control } = useFormContext<TransactionFormValues>();
  const { field } = useController({ control, name: 'endDate' });
  const date = useWatch({ control, name: 'date' });
  const [isOpen, setIsOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const endDate = field.value ? dayjs(field.value) : null;
  const earliestEnd = dayjs(date).add(1, 'day');
  const isTooEarly =
    !!endDate && field.value !== savedEndDate && endDate.isBefore(earliestEnd, 'day');

  return (
    <Column>
      <ButtonBase
        ref={element => {
          setAnchorEl(element);
          field.ref(element);
        }}
        aria-haspopup="dialog"
        aria-invalid={isTooEarly}
        onClick={() => setIsOpen(true)}
        sx={getEndDateFieldStyle(isOpen, isTooEarly)}
      >
        <Column sx={{ minWidth: 0 }}>
          <Typography component="span" variant="caption" color="text.secondary" noWrap>
            {t('fixed.until')}
          </Typography>
          <Typography component="span" fontSize="0.9375rem" noWrap>
            {endDate ? <bdi dir="ltr">{endDate.format('DD/MM/YYYY')}</bdi> : t('fixed.noEnd')}
          </Typography>
        </Column>
        <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
      </ButtonBase>
      {isTooEarly && <FormHelperText error>{tCommon('validation.endDateAfterStart')}</FormHelperText>}
      {isOpen && (
        <DesktopDatePicker
          open
          value={endDate}
          referenceDate={earliestEnd}
          minDate={earliestEnd}
          onChange={next => field.onChange(next?.isValid() ? next.format('YYYY-MM-DD') : undefined)}
          onClose={() => setIsOpen(false)}
          localeText={{ clearButtonLabel: t('fixed.noEnd') }}
          slotProps={{
            textField: { sx: { display: 'none' } },
            popper: { anchorEl },
            actionBar: { actions: ['clear'] },
          }}
        />
      )}
    </Column>
  );
};

export default EndDateField;
