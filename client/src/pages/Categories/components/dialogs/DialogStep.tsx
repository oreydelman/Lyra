import { DialogActions, DialogContent, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

interface DialogStepProps {
  title: string;
  description?: ReactNode;
  actions: ReactNode;
  children?: ReactNode;
}

// The sheet on phones has no title bar, so there the title sits with the content.
const DialogStep = ({ title, description, actions, children }: DialogStepProps) => {
  const isSmallScreen = useIsSmallScreen();

  return (
    <>
      <DialogContent sx={{ pt: 0, px: { xs: 0.5, md: 1 }, pb: 1 }}>
        <Column spacing={2}>
          <Column spacing={0.5}>
            {isSmallScreen && (
              <Typography variant="h6" component="h2" fontWeight={700}>
                {title}
              </Typography>
            )}
            {description && (
              <Typography variant="body2" color="text.secondary">
                {description}
              </Typography>
            )}
          </Column>
          {children}
        </Column>
      </DialogContent>
      <DialogActions>{actions}</DialogActions>
    </>
  );
};

export default DialogStep;
