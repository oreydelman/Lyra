import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import LyraIcon from '@/pages/Login/LyraIcon';
import McpScopeList from '@/pages/McpConsent/McpScopeList';

interface McpConsentLayoutProps {
  title: ReactNode;
  workspacePicker: ReactNode;
  signedInAs: ReactNode;
  redirectNotice: ReactNode;
  error?: ReactNode;
  actions: ReactNode;
}

const McpConsentLayout = ({
  title,
  workspacePicker,
  signedInAs,
  redirectNotice,
  error,
  actions,
}: McpConsentLayoutProps) => (
  <Column spacing={{ xs: 2, sm: 3 }}>
    <Row spacing={1.5} alignItems="center">
      <LyraIcon size={48} />
      <Typography
        variant="h6"
        component="div"
        fontWeight={700}
        sx={{ flex: 1, minWidth: 0, lineHeight: 1.35, overflowWrap: 'anywhere' }}
      >
        {title}
      </Typography>
    </Row>

    <McpScopeList />

    {workspacePicker}

    {signedInAs}

    <Typography
      variant="caption"
      component="div"
      color="text.secondary"
      sx={{ textAlign: 'center', overflowWrap: 'anywhere' }}
    >
      {redirectNotice}
    </Typography>

    {error}

    <Row spacing={1.5}>{actions}</Row>
  </Column>
);

export default McpConsentLayout;
