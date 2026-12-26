import CheckIcon from '@mui/icons-material/Check';
import { Menu, MenuItem } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode, useState } from 'react';

import SettingsRow from '@/components/features/users/SettingsModal/SettingsRow';

interface PickerOption {
  value: string;
  label: string;
  adornment?: ReactNode;
}

interface PickerRowProps {
  icon: ReactNode;
  label: string;
  helper?: string;
  options: PickerOption[];
  selectedValue: string;
  selectValue: (value: string) => void;
}

const PickerRow = ({
  icon,
  label,
  helper,
  options,
  selectedValue,
  selectValue,
}: PickerRowProps) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const selected = options.find(option => option.value === selectedValue);

  const closeMenu = () => setAnchor(null);

  const pickValue = (value: string) => {
    closeMenu();
    selectValue(value);
  };

  return (
    <>
      <SettingsRow
        icon={icon}
        label={label}
        helper={helper}
        value={selected?.label}
        onClick={event => setAnchor(event.currentTarget)}
      />
      <Menu
        open={!!anchor}
        anchorEl={anchor}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {options.map(option => (
          <MenuItem
            key={option.value}
            selected={option.value === selectedValue}
            aria-current={option.value === selectedValue}
            onClick={() => pickValue(option.value)}
            sx={{ minWidth: 180 }}
          >
            <Row spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
              {option.adornment}
              <span>{option.label}</span>
            </Row>
            <CheckIcon
              fontSize="small"
              sx={{ visibility: option.value === selectedValue ? 'visible' : 'hidden' }}
            />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default PickerRow;
