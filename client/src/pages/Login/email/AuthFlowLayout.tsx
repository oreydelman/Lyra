import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Box, IconButton, Typography } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import LanguageSelect from '@/components/shared/ui/LanguageSelect';
import { useVisibleViewportHeight } from '@/hooks/common/useVisibleViewportHeight';
import AuthSplitLayout from '@/pages/Login/AuthSplitLayout';

import { getFlowFooterStyle, getFlowPageStyle, getFlowScrollStyle } from './styles';

interface AuthFlowLayoutProps {
  title: string;
  subtitle?: ReactNode;
  onBack?: () => void;
  header?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}

// The frame of every email sign-in screen. On phones the content scrolls and the main button stays
// pinned above the keyboard. On wide screens the form is centered beside the brand panel.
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
    <AuthSplitLayout>
      <Box component="main" sx={getFlowPageStyle(visibleHeight)}>
        <Box display={{ xs: 'none', md: 'block' }} alignSelf="flex-end" px={3} pt={2} mb="auto">
          <LanguageSelect />
        </Box>
        <ScrollableColumn sx={getFlowScrollStyle}>
          <Column spacing={2.5} sx={{ width: '100%', maxWidth: 420, mx: 'auto' }}>
            {onBack && (
              <IconButton
                onClick={onBack}
                aria-label={t('back')}
                // Pulls the arrow glyph, not the button's padding, onto the content's edge.
                sx={{ alignSelf: 'flex-start', position: 'relative', insetInlineStart: '-12px' }}
              >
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
        <Box display={{ xs: 'none', md: 'block' }} mt="auto" />
      </Box>
    </AuthSplitLayout>
  );
};

export default AuthFlowLayout;
