import CheckIcon from '@mui/icons-material/Check';
import { Typography } from '@mui/material';
import { RHFSelect } from '@oreydelman/myui/inputs';
import { Column, Row } from '@oreydelman/myui/layout';
import { MouseEvent, ReactNode, useId, useRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { getMenuPlacement } from '@/components/features/users/SettingsModal/getMenuPlacement';
import { useHistoryBackedMenu } from '@/components/features/users/SettingsModal/hooks/useHistoryBackedMenu';
import {
  getSettingsRowStyle,
  getSettingsSelectStyle,
} from '@/components/features/users/SettingsModal/styles';
import { PickerOption } from '@/components/features/users/SettingsModal/types';

interface SettingsSelectRowProps {
  name: string;
  icon: ReactNode;
  label: string;
  helper?: string;
  options: PickerOption[];
  selectedValue: string;
  selectValue: (value: string) => void;
}

const SettingsSelectRow = ({
  name,
  icon,
  label,
  helper,
  options,
  selectedValue,
  selectValue,
}: SettingsSelectRowProps) => {
  const labelId = useId();
  const selectRef = useRef<HTMLDivElement>(null);
  const form = useForm({ values: { [name]: selectedValue } });
  const { isOpen, openMenu, closeMenu } = useHistoryBackedMenu(name);

  const openFromRow = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Node;
    // Clicks in the menu reach the row too, although the menu is not inside it on screen.
    const isRowItself =
      event.currentTarget.contains(target) && !selectRef.current?.contains(target);

    if (isRowItself) {
      openMenu();
    }
  };

  const placement =
    isOpen && selectRef.current
      ? getMenuPlacement(
          selectRef.current.getBoundingClientRect(),
          window.innerHeight,
          options.length
        )
      : null;

  const renderOption = ({ adornment, label: optionLabel }: PickerOption) => (
    <Row spacing={1} alignItems="center" minWidth={0}>
      {adornment}
      <span>{optionLabel}</span>
    </Row>
  );

  return (
    <Row alignItems="center" spacing={1.5} sx={getSettingsRowStyle()} onClick={openFromRow}>
      {icon}
      <Column spacing={0.25} flex={1} minWidth={0}>
        <Typography id={labelId} variant="body2" fontWeight={600}>
          {label}
        </Typography>
        {helper && (
          <Typography variant="caption" color="text.secondary">
            {helper}
          </Typography>
        )}
      </Column>
      {/* MyUI's select ref is not the element on screen, which the menu placement has to measure. */}
      <Row ref={selectRef} flexShrink={0}>
        <FormProvider {...form}>
          <RHFSelect
            name={name}
            variant="outlined"
            size="small"
            sx={getSettingsSelectStyle()}
            onChange={event => selectValue(event.target.value)}
            options={options.map(option => ({
              value: option.value,
              label: option.label,
              content: (
                <Row spacing={1} alignItems="center" justifyContent="space-between" width="100%">
                  {renderOption(option)}
                  <CheckIcon
                    fontSize="small"
                    sx={{ visibility: option.value === selectedValue ? 'visible' : 'hidden' }}
                  />
                </Row>
              ),
            }))}
            slotProps={{
              select: {
                labelId,
                open: isOpen,
                onOpen: openMenu,
                onClose: closeMenu,
                renderValue: value =>
                  renderOption(options.find(option => option.value === value) ?? options[0]),
                MenuProps: {
                  anchorOrigin: {
                    vertical: placement?.isAbove ? 'top' : 'bottom',
                    horizontal: 'center',
                  },
                  transformOrigin: {
                    vertical: placement?.isAbove ? 'bottom' : 'top',
                    horizontal: 'center',
                  },
                  slotProps: { paper: { sx: { maxHeight: placement?.maxHeight } } },
                },
              },
            }}
          />
        </FormProvider>
      </Row>
    </Row>
  );
};

export default SettingsSelectRow;
