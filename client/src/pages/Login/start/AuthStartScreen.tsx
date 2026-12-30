import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { Button, Divider, Typography, useMediaQuery, useTheme } from '@mui/material';
import { Column, Row, ScrollableColumn } from '@oreydelman/myui/layout';
import { CredentialResponse } from '@react-oauth/google';
import { useTranslation } from 'react-i18next';

import LanguageSelect from '@/components/shared/ui/LanguageSelect';
import AuthSplitLayout from '@/pages/Login/AuthSplitLayout';
import AuthSwitchLine from '@/pages/Login/AuthSwitchLine';
import LyraIcon from '@/pages/Login/LyraIcon';
import { AuthMode } from '@/pages/Login/types';
import { isInAppBrowser } from '@/utils/device';

import GoogleAuthButton from './GoogleAuthButton';
import InAppGoogleCard from './InAppGoogleCard';
import LegalNotice from './LegalNotice';
import {
  getEmailButtonStyle,
  getStartGroupStyle,
  getStartHeaderStyle,
  getStartPageStyle,
  getStartScrollStyle,
} from './styles';

interface AuthStartScreenProps {
  mode: AuthMode;
  onGoogleCredential: (response: CredentialResponse) => void;
  onGoogleError: () => void;
  onGoogleOpen: () => void;
  onContinueWithEmail: () => void;
  onSwitchMode: () => void;
  onLeave: () => void;
}

const AuthStartScreen = ({
  mode,
  onGoogleCredential,
  onGoogleError,
  onGoogleOpen,
  onContinueWithEmail,
  onSwitchMode,
  onLeave,
}: AuthStartScreenProps) => {
  const { t, i18n } = useTranslation('login');
  const theme = useTheme();
  const isWide = useMediaQuery(theme.breakpoints.up('md'));
  const inAppBrowser = isInAppBrowser();
  const BackIcon = i18n.dir() === 'rtl' ? ArrowForwardIcon : ArrowBackIcon;

  // Google refuses to run inside the Facebook and Instagram browsers, so email leads there.
  const emailButton = (
    <Button
      variant={inAppBrowser ? 'contained' : 'outlined'}
      fullWidth
      startIcon={<MailOutlineIcon />}
      onClick={onContinueWithEmail}
      sx={getEmailButtonStyle(inAppBrowser)}
    >
      {t(`start.${mode}.email`)}
    </Button>
  );

  const switchLine = (
    <AuthSwitchLine
      prompt={t(`start.${mode}.switchPrompt`)}
      linkLabel={t(`start.${mode}.switchLink`)}
      onSwitch={onSwitchMode}
    />
  );

  return (
    <AuthSplitLayout>
      <Column component="main" sx={getStartPageStyle(theme)}>
        <Row alignItems="center" justifyContent="space-between" sx={getStartHeaderStyle}>
          <Button color="inherit" startIcon={<BackIcon />} onClick={onLeave}>
            {t('backToHome')}
          </Button>
          <LanguageSelect />
        </Row>
        <ScrollableColumn sx={getStartScrollStyle}>
          <Column spacing={2} sx={getStartGroupStyle}>
            <Column spacing={1} alignItems="center" textAlign="center" pb={1.5}>
              {!isWide && <LyraIcon size={46} />}
              <Typography variant="h5" component="h1" fontWeight={700}>
                {t(`start.${mode}.title`)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t(`start.${mode}.subtitle`)}
              </Typography>
            </Column>
            {inAppBrowser ? (
              <>
                {emailButton}
                <Divider>{t('inapp_google_divider')}</Divider>
                <InAppGoogleCard />
              </>
            ) : (
              <>
                <GoogleAuthButton
                  mode={mode}
                  onCredential={onGoogleCredential}
                  onError={onGoogleError}
                  onOpen={onGoogleOpen}
                />
                <Divider>{t('or')}</Divider>
                {emailButton}
              </>
            )}
            {isWide && (
              <>
                <LegalNotice />
                <Divider />
              </>
            )}
            {switchLine}
          </Column>
        </ScrollableColumn>
        {!isWide && (
          <Column px={3} pb="max(16px, env(safe-area-inset-bottom))" flexShrink={0}>
            <LegalNotice />
          </Column>
        )}
      </Column>
    </AuthSplitLayout>
  );
};

export default AuthStartScreen;
