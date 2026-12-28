import { Switch, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import AllowEditingDialog from '@/components/features/users/SettingsModal/AllowEditingDialog';
import { getCategoryEditingRowStyle } from '@/components/features/users/SettingsModal/styles';
import { useOpen } from '@/hooks/common/useOpen';
import { useSetCategoryEditing } from '@/hooks/entities/useMcpConnections';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { McpConnection } from '@/types/McpConnection';

const CategoryEditingSwitch = ({ connection }: { connection: McpConnection }) => {
  const { t } = useTranslation('mcp');
  const { alertError } = useSnackbar();
  const [isDialogOpen, openDialog, closeDialog] = useOpen();
  const setEditing = useSetCategoryEditing();
  // Shows where the switch is going while the server answers.
  const isOn = setEditing.isPending ? setEditing.variables.isAllowed : connection.access.categories;

  const saveEditing = (isAllowed: boolean) =>
    setEditing.mutateAsync(
      { connectionId: connection.id, isAllowed },
      { onError: () => alertError(t('connectedApps.editing.error')) }
    );

  const switchEditing = (isAllowed: boolean) => {
    if (isAllowed) {
      openDialog();

      return;
    }

    saveEditing(false).catch(() => undefined);
  };

  return (
    <>
      <Row
        component="label"
        alignItems="center"
        justifyContent="space-between"
        sx={getCategoryEditingRowStyle()}
      >
        <Typography variant="body2" component="span">
          {t('connectedApps.editing.label')}
        </Typography>
        <Switch
          checked={isOn}
          onChange={(_, checked) => switchEditing(checked)}
          disabled={setEditing.isPending}
        />
      </Row>
      {isDialogOpen && (
        <AllowEditingDialog
          isOpen={isDialogOpen}
          closeDialog={closeDialog}
          connection={connection}
          allowEditing={() => saveEditing(true)}
          isPending={setEditing.isPending}
        />
      )}
    </>
  );
};

export default CategoryEditingSwitch;
