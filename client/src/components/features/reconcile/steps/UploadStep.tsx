import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Button, DialogActions, Typography } from '@mui/material';
import { useIsMobile } from '@oreydelman/myui/hooks';
import { Column } from '@oreydelman/myui/layout';
import { FileDropZone } from '@oreydelman/myui/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import FileKinds from '@/components/features/reconcile/FileKinds';
import StatementFileItem from '@/components/features/reconcile/StatementFileItem';
import StepContent from '@/components/features/reconcile/StepContent';
import UploadRange from '@/components/features/reconcile/UploadRange';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
import IconText from '@/components/shared/ui/IconText';
import { ALLOWED_EXTENSIONS } from '@/pages/Import/constants/upload';

interface UploadStepProps {
  flow: ReconcileFlow;
  checkpointDate: string | null;
}

const UploadStep = ({ flow, checkpointDate }: UploadStepProps) => {
  const { t } = useTranslation('reconcile');
  const { files, addFiles, removeFile, cardRows, bankRows, isReading } = flow.statementFiles;
  const isMobile = useIsMobile();
  const [isMissingFiles, setIsMissingFiles] = useState(false);
  const hasRows = cardRows.length + bankRows.length > 0;
  const isBankOnly = bankRows.length > 0 && cardRows.length === 0 && !isReading;

  const addChosenFiles = (added: File[]) => {
    setIsMissingFiles(false);
    addFiles(added);
  };

  const compareFiles = () => {
    if (!hasRows) {
      setIsMissingFiles(true);

      return;
    }

    flow.compareFiles();
  };

  return (
    <>
      <StepContent>
        <UploadRange checkpointDate={checkpointDate} />
        <FileDropZone
          onFiles={addChosenFiles}
          accept={ALLOWED_EXTENSIONS.join(',')}
          isMultiple
          title={isMobile ? t('upload.pickTitle') : t('upload.dropTitle')}
          buttonLabel={t('upload.chooseFiles')}
          note={<FileKinds />}
        />
        {files.length > 0 && (
          <Column>
            {files.map(file => (
              <StatementFileItem key={file.id} file={file} removeFile={() => removeFile(file.id)} />
            ))}
          </Column>
        )}
        {isMissingFiles && (
          <Typography variant="body2" color="error" role="alert">
            {t('upload.needFile')}
          </Typography>
        )}
        {isBankOnly && (
          <Typography variant="body2" color="text.secondary">
            {t('upload.bankOnly')}
          </Typography>
        )}
        <IconText
          icon={<LockOutlinedIcon fontSize="small" />}
          variant="caption"
          color="text.secondary"
        >
          {t('upload.privacyShort')}
        </IconText>
      </StepContent>
      <DialogActions>
        <Button color="inherit" onClick={() => flow.goTo('confirm')}>
          {t('ui.back')}
        </Button>
        <Button
          variant="contained"
          disabled={isReading}
          loading={flow.isComparing}
          onClick={compareFiles}
        >
          {isReading ? t('upload.readingButton') : t('upload.compare')}
        </Button>
      </DialogActions>
    </>
  );
};

export default UploadStep;
