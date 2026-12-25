import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { IconButton, InputAdornment } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

// Props for MyUI's TextInput: the eye toggle sits in its standard input slot, nothing is restyled.
export const usePasswordVisibility = () => {
  const { t } = useTranslation('login');
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => setIsVisible(visible => !visible);

  return {
    type: isVisible ? 'text' : 'password',
    slotProps: {
      input: {
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              onClick={toggleVisibility}
              edge="end"
              aria-label={isVisible ? t('hidePassword') : t('showPassword')}
              aria-pressed={isVisible}
            >
              {isVisible ? <VisibilityIcon /> : <VisibilityOffIcon />}
            </IconButton>
          </InputAdornment>
        ),
      },
      htmlInput: { dir: 'ltr' },
    },
  };
};
