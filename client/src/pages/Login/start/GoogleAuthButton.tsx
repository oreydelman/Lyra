import { Box } from '@mui/material';
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AuthMode } from '@/pages/Login/types';

const GOOGLE_MAX_WIDTH = 400;

interface GoogleAuthButtonProps {
  mode: AuthMode;
  onCredential: (response: CredentialResponse) => void;
  onError: () => void;
  onOpen: () => void;
}

// Google draws this button and takes its width only in pixels, so the column is measured.
const GoogleAuthButton = ({ mode, onCredential, onError, onOpen }: GoogleAuthButtonProps) => {
  const { i18n } = useTranslation();
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = frame.current;

    if (!element) {
      return;
    }

    const measure = () => setWidth(Math.min(element.offsetWidth, GOOGLE_MAX_WIDTH));
    measure();

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    // The light color scheme stops the browser painting white corners behind Google's frame.
    <Box ref={frame} display="flex" justifyContent="center" minHeight={40} sx={{ colorScheme: 'light' }}>
      <GoogleLogin
        key={`${i18n.language}-${width}`}
        onSuccess={onCredential}
        onError={onError}
        click_listener={onOpen}
        text={mode === 'signup' ? 'signup_with' : 'signin_with'}
        locale={i18n.language}
        shape="pill"
        size="large"
        width={width || undefined}
        ux_mode="popup"
        useOneTap={false}
      />
    </Box>
  );
};

export default GoogleAuthButton;
