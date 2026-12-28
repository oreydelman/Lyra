import { Box } from '@mui/material';
import { ReactNode } from 'react';

import BrandPanel from './brand/BrandPanel';

interface AuthSplitLayoutProps {
  children: ReactNode;
}

// The form comes first in the document, so it sits where reading starts in both directions.
const AuthSplitLayout = ({ children }: AuthSplitLayoutProps) => (
  <Box
    display="grid"
    gridTemplateColumns={{ xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }}
    height="100%"
    width="100%"
  >
    {children}
    <BrandPanel />
  </Box>
);

export default AuthSplitLayout;
