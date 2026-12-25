import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import {
  Box,
  Card,
  CardContent,
  Divider,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Button } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { Trans, useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';

import { SignedInDto } from '@/api/passwordAuth';
import loginMobile from '@/assets/loginMobile.webp';
import LanguageSelect from '@/components/shared/ui/LanguageSelect';
import { ROUTES } from '@/constants/Routes';
import AuthSplitLayout from '@/pages/Login/AuthSplitLayout';
import EmailAuthFlow from '@/pages/Login/email/EmailAuthFlow';
import { EMAIL_FLOW_STEPS, EmailFlowStep } from '@/pages/Login/email/types';
import InAppBrowserNotice from '@/pages/Login/InAppBrowserNotice';
import LyraIcon from '@/pages/Login/LyraIcon';
import {
  getEmailButtonStyle,
  getHomeButtonStyle,
  getStartCardStyle,
  getStartPageStyle,
  getStartSubtitleStyle,
  getStartTitleStyle,
} from '@/pages/Login/styles';
import { useAuth } from '@/providers/AuthProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { isInAppBrowser } from '@/utils/device';

const isSafeInternalPath = (path: string | null): path is string =>
  !!path && path.startsWith('/') && !path.startsWith('//') && !path.includes('://');

const readFlowStep = (value: string | null): EmailFlowStep | null =>
  EMAIL_FLOW_STEPS.includes(value as EmailFlowStep) ? (value as EmailFlowStep) : null;

const LoginPage = () => {
  const { t, i18n } = useTranslation('login');
  const isRtl = i18n.language === 'he';
  const { user, loginWithGoogle, startSession } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { alertError } = useSnackbar();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isWide = useMediaQuery(theme.breakpoints.up('md'));
  const inAppBrowser = isInAppBrowser();

  const nextParam = searchParams.get('next');
  const postLoginTarget = isSafeInternalPath(nextParam) ? nextParam : ROUTES.OVERVIEW_URL;
  const flowStep = readFlowStep(searchParams.get('flow'));

  // Each step is a history entry, so the phone's back button walks back through the flow.
  const goToFlowStep = (step: EmailFlowStep) => {
    const next = new URLSearchParams(searchParams);
    next.set('flow', step);
    setSearchParams(next);
  };

  const exitEmailFlow = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('flow');
    setSearchParams(next);
  };

  const finishEmailSignIn = (session: SignedInDto) => {
    startSession(session);
    navigate(postLoginTarget, { replace: true });
  };

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    if (credentialResponse.credential) {
      try {
        await loginWithGoogle(credentialResponse.credential);
        navigate(postLoginTarget);
      } catch (err) {
        console.error('Google login failed:', err);
      }
    }
  };

  if (user) {
    return <Navigate to={postLoginTarget} replace />;
  }

  if (flowStep) {
    return (
      <EmailAuthFlow
        step={flowStep}
        goTo={goToFlowStep}
        exitToStart={exitEmailFlow}
        onSignedIn={finishEmailSignIn}
      />
    );
  }

  const emailButton = (
    <Button
      variant="outlined"
      fullWidth
      startIcon={<MailOutlineIcon />}
      onClick={() => goToFlowStep('signin')}
      sx={getEmailButtonStyle}
    >
      {t('continueWithEmail')}
    </Button>
  );

  return (
    <AuthSplitLayout>
      <Box component="main" sx={getStartPageStyle(loginMobile)}>
        <Box
          sx={{
            position: 'absolute',
            top: { xs: 16, md: 24 },
            insetInlineEnd: { xs: 16, md: 24 },
            zIndex: 10,
          }}
        >
          <LanguageSelect />
        </Box>
        <Button
          onClick={() => navigate(ROUTES.HOME_URL)}
          startIcon={isRtl ? <ArrowForwardIcon /> : <ArrowBackIcon />}
          sx={getHomeButtonStyle}
        >
          {t('backToHome')}
        </Button>
        <Card sx={getStartCardStyle}>
          <CardContent sx={{ py: isMobile ? 3 : 5, height: '100%' }}>
            <Column height="100%" justifyContent="space-between" spacing={isMobile ? 2 : 3}>
              <Column spacing={isMobile ? 0.5 : 1} alignItems={'center'}>
                {!isWide && <LyraIcon size={isMobile ? 56 : 80} />}
                <Typography
                  variant={isMobile ? 'h6' : 'h4'}
                  fontWeight={700}
                  sx={getStartTitleStyle}
                >
                  {t('title')}
                </Typography>
                <Typography variant="body1" sx={getStartSubtitleStyle}>
                  {t('subtitle')}
                </Typography>
              </Column>
              <Column spacing={2}>
                {inAppBrowser ? (
                  <InAppBrowserNotice />
                ) : (
                  <Box
                    display="flex"
                    justifyContent="center"
                    sx={{
                      '& button': {
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          transform: 'scale(1.05)',
                          boxShadow: '0 8px 24px rgba(66, 133, 244, 0.3)',
                        },
                      },
                    }}
                  >
                    <GoogleLogin
                      onSuccess={handleSuccess}
                      onError={() => alertError('Google login failed')}
                      shape="pill"
                      useOneTap={false}
                      ux_mode="popup"
                      width="200px"
                    />
                  </Box>
                )}
                <Divider
                  sx={{
                    color: { xs: 'rgba(255,255,255,0.5)', md: 'text.secondary' },
                    fontSize: '0.8rem',
                  }}
                >
                  {t('or')}
                </Divider>
                {emailButton}
                {!inAppBrowser && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      color: { xs: 'rgba(255, 255, 255, 0.4)', md: 'text.secondary' },
                      fontSize: '0.75rem',
                      mt: 0.5,
                    }}
                  >
                    <Trans
                      i18nKey="legal_acceptance"
                      t={t}
                      components={{
                        1: (
                          <a
                            href={ROUTES.TERMS_OF_SERVICE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'inherit', textDecoration: 'underline' }}
                          >
                            Terms
                          </a>
                        ),
                        2: (
                          <a
                            href={ROUTES.PRIVACY_POLICY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'inherit', textDecoration: 'underline' }}
                          >
                            Privacy
                          </a>
                        ),
                      }}
                    />
                  </Typography>
                )}
              </Column>
            </Column>
          </CardContent>
        </Card>
        <Typography
          variant="caption"
          sx={{
            display: { xs: 'flex', md: 'none' },
            position: 'absolute',
            bottom: 'max(16px, env(safe-area-inset-bottom))',
            insetInline: 0,
            textAlign: 'center',
            color: 'rgba(255, 255, 255, 0.6)',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 0.75,
          }}
        >
          <LockOutlinedIcon sx={{ fontSize: 14 }} />
          {t('noBankNote')}
        </Typography>
      </Box>
    </AuthSplitLayout>
  );
};

export default LoginPage;
