import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Button, Paper, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { isAndroidDevice } from '@/utils/device';

import { getGoogleCardStyle } from './styles';

const COPIED_FEEDBACK_MS = 2000;

// The whole address goes along, so an invitation or a destination is never lost on the way out.
const buildChromeIntentUrl = () => {
  const { host, pathname, search } = window.location;

  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;end`;
};

const InAppGoogleCard = () => {
  const { t } = useTranslation('login');
  const [copied, setCopied] = useState(false);

  const openInChrome = () => {
    window.location.href = buildChromeIntentUrl();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // The clipboard can be missing or throw inside the in-app browser; copying is best effort.
    }

    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
  };

  return (
    <Paper variant="outlined" sx={getGoogleCardStyle}>
      <Column spacing={1.5} alignItems="center">
        <Typography variant="body2" color="text.secondary">
          {t('inapp_banner')}
        </Typography>
        {isAndroidDevice() ? (
          <Button variant="outlined" startIcon={<OpenInNewIcon />} onClick={openInChrome}>
            {t('inapp_open_chrome')}
          </Button>
        ) : (
          <Column spacing={0.25}>
            <Typography variant="subtitle2">{t('inapp_open_title')}</Typography>
            <Typography variant="caption" color="text.secondary">
              {t('inapp_open_hint')}
            </Typography>
          </Column>
        )}
        <Button
          variant="text"
          size="small"
          startIcon={copied ? <CheckIcon /> : <ContentCopyIcon />}
          onClick={copyLink}
        >
          {copied ? t('inapp_copied') : t('inapp_copy')}
        </Button>
      </Column>
    </Paper>
  );
};

export default InAppGoogleCard;
