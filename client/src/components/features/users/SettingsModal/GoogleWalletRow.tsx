import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import { Button } from '@mui/material';
import { IconFrame } from '@oreydelman/myui/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import DisconnectGoogleWalletDialog from '@/components/features/users/SettingsModal/DisconnectGoogleWalletDialog';
import SettingsRow from '@/components/features/users/SettingsModal/SettingsRow';
import { useGoogleWalletConnection } from '@/hooks/entities/useGoogleWalletConnection';

// Google Wallet is no longer offered, so only people who still have it connected see it.
const GoogleWalletRow = () => {
  const { t } = useTranslation('user');
  const { data: connection } = useGoogleWalletConnection();
  const [isConfirming, setIsConfirming] = useState(false);

  if (!connection?.connected) {
    return null;
  }

  return (
    <>
      <SettingsRow
        icon={<IconFrame icon={AccountBalanceWalletOutlinedIcon} />}
        label="Google Wallet"
      >
        <Button color="error" size="small" onClick={() => setIsConfirming(true)}>
          {t('settingsModal.googleWallet.disconnect')}
        </Button>
      </SettingsRow>
      <DisconnectGoogleWalletDialog
        isOpen={isConfirming}
        closeDialog={() => setIsConfirming(false)}
      />
    </>
  );
};

export default GoogleWalletRow;
