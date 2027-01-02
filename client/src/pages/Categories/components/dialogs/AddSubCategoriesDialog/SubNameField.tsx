import { AddSubCategoriesDTO, MAX_CATEGORY_NAME_LENGTH } from '@lyra/shared';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton, InputAdornment, Popover } from '@mui/material';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column, Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import { categoryIcons } from '@/constants/CategoryIcons';
import IconGridPicker from '@/pages/Categories/components/CategoryForm/IconGridPicker';

interface SubNameFieldProps {
  index: number;
  color: string;
  onRemove?: () => void;
}

const SubNameField = ({ index, color, onRemove }: SubNameFieldProps) => {
  const { t } = useTranslation('categories');
  const { control, setValue } = useFormContext<AddSubCategoriesDTO>();
  const icon = useWatch({ control, name: `subs.${index}.icon` });
  const [iconAnchor, setIconAnchor] = useState<HTMLElement | null>(null);

  const closeIcons = () => setIconAnchor(null);

  useBackLayer(!!iconAnchor, closeIcons);

  return (
    <>
      <Row alignItems="center" spacing={1}>
        <IconButton
          aria-label={t('subs.chooseIcon')}
          aria-haspopup="true"
          onClick={event => setIconAnchor(event.currentTarget)}
          sx={{ p: 0.5 }}
        >
          <CategoryIconFrame color={color} icon={icon} />
        </IconButton>
        <Column sx={{ flex: 1, minWidth: 0 }}>
          <TextInput
            name={`subs.${index}.name`}
            label={t('fields.name')}
            autoFocus
            autoComplete="off"
            slotProps={{
              htmlInput: { maxLength: MAX_CATEGORY_NAME_LENGTH },
              input: {
                endAdornment: onRemove && (
                  <InputAdornment position="end">
                    <IconButton edge="end" aria-label={t('subs.remove')} onClick={onRemove}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </Column>
      </Row>
      <Popover
        open={!!iconAnchor}
        anchorEl={iconAnchor}
        onClose={closeIcons}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { p: 2, borderRadius: 2, width: 280 } } }}
      >
        <IconGridPicker
          icons={categoryIcons}
          value={icon}
          onChange={nextIcon => {
            setValue(`subs.${index}.icon`, nextIcon);
            closeIcons();
          }}
        />
      </Popover>
    </>
  );
};

export default SubNameField;
