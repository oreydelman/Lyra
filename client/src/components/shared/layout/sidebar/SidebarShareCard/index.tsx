import LinkIcon from '@mui/icons-material/Link';
import TelegramIcon from '@mui/icons-material/Telegram';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { alpha, Box, IconButton, Typography, useTheme } from '@mui/material';
import { useSidebar } from '@oreydelman/myui/shell';
import { useTranslation } from 'react-i18next';

import api from '@/api/axios';
import Row from '@/components/shared/layout/containers/Row';
import { LYRA_PUBLIC_URL } from '@/constants/app';
import { API_ROUTES } from '@/constants/Routes';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useAuth } from '@/providers/AuthProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { ShareMethod } from '@/types/Admin';

const WHATSAPP_GREEN = '#25D366';
const TELEGRAM_BLUE = '#3897e0';

const SidebarShareCard = () => {
  const { t } = useTranslation('sidebar');
  const theme = useTheme();
  const { expanded } = useSidebar();
  const { user } = useAuth();
  const { alertSuccess } = useSnackbar();
  const isSmallScreen = useIsSmallScreen();

  if (!expanded) {
    return null;
  }

  const trackShareClick = (method: ShareMethod) => {
    if (user?.analyticsConsent !== 'accepted') {
      return;
    }

    void api.post(API_ROUTES.ANALYTICS_SHARE_CLICK, { method }).catch(() => {});
  };

  const shareToWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${t('share.shareText')} ${LYRA_PUBLIC_URL}`)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    trackShareClick('whatsapp');
  };

  const shareToTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(LYRA_PUBLIC_URL)}&text=${encodeURIComponent(t('share.shareText'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    trackShareClick('telegram');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(LYRA_PUBLIC_URL);
      alertSuccess(t('share.linkCopied'));
      trackShareClick('copy_link');
    } catch {
      // Clipboard API unavailable (HTTP / insecure context) — silent
    }
  };

  const getButtonStyle = (color: string, isNeutral = false) => ({
    flex: isSmallScreen ? 'none' : 1,
    width: isSmallScreen ? 34 : undefined,
    borderRadius: '8px',
    padding: isSmallScreen ? '6px 0' : '8px 0',
    backgroundColor: isNeutral ? alpha(theme.palette.text.secondary, 0.08) : alpha(color, 0.12),
    border: isNeutral
      ? `0.5px solid ${alpha(theme.palette.text.secondary, 0.15)}`
      : `0.5px solid ${alpha(color, 0.25)}`,
    color: isNeutral ? theme.palette.text.secondary : color,
    '&:hover': {
      backgroundColor: isNeutral ? alpha(theme.palette.text.secondary, 0.14) : alpha(color, 0.2),
    },
  });

  return (
    <Box
      sx={{
        margin: '8px 12px 0',
        padding: isSmallScreen ? '6px 10px' : '10px',
        display: isSmallScreen ? 'flex' : undefined,
        alignItems: isSmallScreen ? 'center' : undefined,
        justifyContent: isSmallScreen ? 'space-between' : undefined,
        gap: 1,
        borderRadius: '12px',
        backgroundColor: 'action.selected',
      }}
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          display: 'block',
          marginBottom: isSmallScreen ? 0 : '8px',
          color: 'text.primary',
        }}
      >
        {t('share.title')}
      </Typography>

      <Row spacing={0.75}>
        <IconButton
          aria-label={t('share.ariaWhatsApp')}
          onClick={shareToWhatsApp}
          sx={getButtonStyle(WHATSAPP_GREEN)}
        >
          <WhatsAppIcon sx={{ fontSize: 18 }} />
        </IconButton>

        <IconButton
          aria-label={t('share.ariaTelegram')}
          onClick={shareToTelegram}
          sx={getButtonStyle(TELEGRAM_BLUE)}
        >
          <TelegramIcon sx={{ fontSize: 18 }} />
        </IconButton>

        <IconButton
          aria-label={t('share.ariaCopyLink')}
          onClick={copyLink}
          sx={getButtonStyle(theme.palette.text.secondary, true)}
        >
          <LinkIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Row>
    </Box>
  );
};

export default SidebarShareCard;
