import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import LyraIcon from '@/pages/Login/LyraIcon';
import McpConsentCard from '@/pages/McpConsent/McpConsentCard';

interface McpConsentLayoutProps {
  title: ReactNode;
  scopeList: ReactNode;
  editingPermission: ReactNode;
  workspacePicker: ReactNode;
  signedInAs: ReactNode;
  redirectNotice: ReactNode;
  error?: ReactNode;
  actions: ReactNode;
}

const McpConsentLayout = ({
  title,
  scopeList,
  editingPermission,
  workspacePicker,
  signedInAs,
  redirectNotice,
  error,
  actions,
}: McpConsentLayoutProps) => (
  <McpConsentCard
    footer={
      <>
        {error}
        <Typography
          variant="caption"
          component="div"
          color="text.secondary"
          sx={{ textAlign: 'center', overflowWrap: 'anywhere' }}
        >
          {redirectNotice}
        </Typography>
        <Row spacing={1.5}>{actions}</Row>
      </>
    }
  >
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

      {scopeList}

      {editingPermission}

      {workspacePicker}

      {signedInAs}
    </Column>
  </McpConsentCard>
);

export default McpConsentLayout;
