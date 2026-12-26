import { Card, CardContent } from '@mui/material';
import { ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getConsentCardContentStyle, getConsentPageStyle } from '@/pages/McpConsent/styles';

const McpConsentCard = ({ children }: { children: ReactNode }) => (
  // The public layout clips at 100vh, which on phones also counts the area behind the address bar.
  <ScrollableColumn flex={1} minHeight={0} maxHeight="100dvh" sx={getConsentPageStyle()}>
    <Card sx={{ width: '100%', maxWidth: 460, m: 'auto', borderRadius: 4 }}>
      <CardContent sx={getConsentCardContentStyle()}>{children}</CardContent>
    </Card>
  </ScrollableColumn>
);

export default McpConsentCard;
