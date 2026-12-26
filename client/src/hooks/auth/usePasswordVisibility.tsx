import { IconButton, InputAdornment } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import PasswordVisibilityIcon from '@/components/features/auth/PasswordVisibilityIcon';

// Props for MyUI's TextInput: the eye toggle sits in its standard input slot, nothing is restyled.
export const usePasswordVisibility = () => {
  const { t, i18n } = useTranslation('login');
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
              <PasswordVisibilityIcon isVisible={isVisible} />
            </IconButton>
          </InputAdornment>
        ),
      },
      // Passwords are typed left to right, but sit on the side the language reads from.
      htmlInput: { dir: 'ltr', style: { textAlign: i18n.dir() === 'rtl' ? 'right' : 'left' } },
    },
  };
};
