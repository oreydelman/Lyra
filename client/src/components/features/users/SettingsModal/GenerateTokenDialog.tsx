import { AppDialog, type BaseDialogProps } from '@oreydelman/myui/dialogs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import GenerateTokenForm from '@/components/features/users/SettingsModal/GenerateTokenForm';
import PersonalTokenReveal from '@/components/features/users/SettingsModal/PersonalTokenReveal';
import { CreatedPersonalToken } from '@/types/McpConnection';

const GenerateTokenDialog = ({ isOpen, closeDialog }: BaseDialogProps) => {
  const { t } = useTranslation('mcp');
  const [createdToken, setCreatedToken] = useState<CreatedPersonalToken | null>(null);

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={createdToken ? t('personalToken.readyTitle') : t('personalToken.dialogTitle')}
      maxWidth="sm"
    >
      {createdToken ? (
        <PersonalTokenReveal createdToken={createdToken} closeDialog={closeDialog} />
      ) : (
        <GenerateTokenForm closeDialog={closeDialog} showCreatedToken={setCreatedToken} />
      )}
    </AppDialog>
  );
};

export default GenerateTokenDialog;
