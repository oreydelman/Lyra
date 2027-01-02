import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import { Popover, useTheme } from '@mui/material';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { TextInput } from '@oreydelman/myui/inputs';
import { KeyboardEvent, useRef, useState } from 'react';
import { useController } from 'react-hook-form';

import DayOfMonthGrid from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/DayOfMonthGrid';
import { getDayFieldStyle } from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/styles';

const OPEN_KEYS = ['Enter', ' ', 'ArrowDown'];

interface DayOfMonthFieldProps {
  name: string;
  label: string;
}

// Not MyUI: its date picker needs a full date, and this day repeats every month.
const DayOfMonthField = ({ name, label }: DayOfMonthFieldProps) => {
  const theme = useTheme();
  const { field } = useController({ name });
  const anchorRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Popover positions are computed in script, so the RTL style plugin can't mirror them.
  const startSide = theme.direction === 'rtl' ? 'right' : 'left';

  const openMenu = () => setIsOpen(true);
  const closeMenu = () => setIsOpen(false);

  useBackLayer(isOpen, closeMenu);

  const openMenuFromKeyboard = (event: KeyboardEvent) => {
    if (OPEN_KEYS.includes(event.key)) {
      event.preventDefault();
      openMenu();
    }
  };

  const selectDay = (day: number) => {
    field.onChange(day);
    closeMenu();
  };

  return (
    <>
      <TextInput
        ref={anchorRef}
        name={name}
        label={label}
        onClick={openMenu}
        onKeyDown={openMenuFromKeyboard}
        sx={getDayFieldStyle()}
        slotProps={{
          input: {
            readOnly: true,
            endAdornment: <CalendarMonthRoundedIcon fontSize="small" color="action" />,
          },
          htmlInput: { role: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': isOpen },
        }}
      />
      <Popover
        open={isOpen}
        anchorEl={() => anchorRef.current?.closest('.MuiInputBase-root') ?? anchorRef.current}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: startSide }}
        transformOrigin={{ vertical: 'top', horizontal: startSide }}
        slotProps={{ paper: { sx: { mt: 0.5, borderRadius: '12px' }, role: 'dialog', 'aria-label': label } }}
      >
        <DayOfMonthGrid selectedDay={field.value} onSelectDay={selectDay} />
      </Popover>
    </>
  );
};

export default DayOfMonthField;
