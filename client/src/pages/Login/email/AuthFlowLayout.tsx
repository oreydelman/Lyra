import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Box, IconButton, Typography } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useVisibleViewportHeight } from '@/hooks/common/useVisibleViewportHeight';

import { getFlowFooterStyle, getFlowPageStyle, getFlowScrollStyle } from './styles';

interface AuthFlowLayoutProps {
  title: string;
  subtitle?: ReactNode;
  onBack?: () => void;
  header?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}

// The frame of every email sign-in screen: content scrolls, the footer with the main button stays
// pinned above the keyboard.
const AuthFlowLayout = ({
  title,
  subtitle,
  onBack,
  header,
  children,
  footer,
}: AuthFlowLayoutProps) => {
  const { t, i18n } = useTranslation('login');
  const visibleHeight = useVisibleViewportHeight();
  const isRtl = i18n.dir() === 'rtl';

  return (
    <Box component="main" sx={getFlowPageStyle(visibleHeight)}>
      <ScrollableColumn sx={getFlowScrollStyle}>
        <Column spacing={2.5} sx={{ width: '100%', maxWidth: 420, mx: 'auto' }}>
          {onBack && (
            <IconButton onClick={onBack} aria-label={t('back')} sx={{ alignSelf: 'flex-start' }}>
              {isRtl ? <ArrowForwardIcon /> : <ArrowBackIcon />}
            </IconButton>
          )}
          {header}
          <Column spacing={1}>
            <Typography variant="h5" component="h1" fontWeight={700}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Column>
          {children}
        </Column>
      </ScrollableColumn>
      <Box sx={getFlowFooterStyle}>
        <Column spacing={1.5} sx={{ width: '100%', maxWidth: 420, mx: 'auto' }}>
          {footer}
        </Column>
      </Box>
    </Box>
  );
};

export default AuthFlowLayout;
