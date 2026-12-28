import { Dialog, DialogContent } from '@mui/material';
import { useState } from 'react';

import { useIsMobile } from '@/hooks/common/useIsMobile';

import OnboardingShell from './OnboardingShell';
import { getDialogPaperStyle } from './styles';

const BillingDayOnboardingDialog = () => {
  const [dismissed, setDismissed] = useState(false);
  const isMobile = useIsMobile();

  if (dismissed) {
    return null;
  }

  return (
    <Dialog
      open
      maxWidth="xs"
      fullWidth
      fullScreen={isMobile}
      disableEscapeKeyDown
      onClose={() => {}}
      slotProps={{ paper: { sx: getDialogPaperStyle(isMobile) } }}
    >
      <DialogContent sx={{ p: 0, overflow: 'hidden' }}>
        <OnboardingShell onDone={() => setDismissed(true)} />
      </DialogContent>
    </Dialog>
  );
};

export default BillingDayOnboardingDialog;
