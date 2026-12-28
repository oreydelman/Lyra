import { Card } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import {
  getConsentCardContentStyle,
  getConsentCardStyle,
  getConsentFooterStyle,
  getConsentPageStyle,
} from '@/pages/McpConsent/styles';

interface McpConsentCardProps {
  children: ReactNode;
  // Stays in sight under the content, however long it is.
  footer?: ReactNode;
}

const McpConsentCard = ({ children, footer }: McpConsentCardProps) => (
  // The public layout clips at 100vh, which on phones also counts the area behind the address bar.
  <Column flex={1} maxHeight="100dvh" sx={getConsentPageStyle()}>
    <Card sx={getConsentCardStyle()}>
      <ScrollableColumn flex="0 1 auto" minHeight={0} sx={getConsentCardContentStyle()}>
        {children}
      </ScrollableColumn>
      {footer && (
        <Column spacing={1.5} sx={getConsentFooterStyle()}>
          {footer}
        </Column>
      )}
    </Card>
  </Column>
);

export default McpConsentCard;
