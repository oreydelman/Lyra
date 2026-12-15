import { Button, CircularProgress, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';

interface MissingBankTransferNoticeProps {
  createBankTransfer: () => void;
  isCreating: boolean;
}

const MissingBankTransferNotice = ({
  createBankTransfer,
  isCreating,
}: MissingBankTransferNoticeProps) => {
  const { t } = useTranslation('transactions');

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 1.5 }}>
      <Column spacing={1.5}>
        <Typography variant="body2" color="text.secondary">
          {t('importWizard.settings.bankStatementHelper')}
        </Typography>
        <Row justifyContent="flex-end">
          <Button
            variant="contained"
            size="small"
            onClick={createBankTransfer}
            disabled={isCreating}
            startIcon={isCreating ? <CircularProgress size={14} color="inherit" /> : undefined}
          >
            {t('importWizard.settings.bankStatementAddPM')}
          </Button>
        </Row>
        <Typography variant="caption" color="error">
          {t('importWizard.settings.bankStatementAddPMError')}
        </Typography>
      </Column>
    </Paper>
  );
};

export default MissingBankTransferNotice;
