import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Button, DialogActions, Typography } from '@mui/material';
import { FileDropZone } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import BackButton from '@/components/features/reconcile/BackButton';
import StatementFileItem from '@/components/features/reconcile/StatementFileItem';
import StepContent from '@/components/features/reconcile/StepContent';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
import IconText from '@/components/shared/ui/IconText';
import { ALLOWED_EXTENSIONS } from '@/pages/Import/constants/upload';

interface UploadStepProps {
  flow: ReconcileFlow;
}

const UploadStep = ({ flow }: UploadStepProps) => {
  const { t } = useTranslation('reconcile');
  const { files, addFiles, removeFile, rows, isReading } = flow.statementFiles;

  return (
    <>
      <StepContent>
        <BackButton goBack={() => flow.goTo('bankBalance')} />
        <Typography variant="h5" fontWeight={700}>
          {t('upload.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('upload.hint')}
        </Typography>
        <FileDropZone
          onFiles={addFiles}
          accept={ALLOWED_EXTENSIONS.join(',')}
          isMultiple
          title={t('upload.chooseFiles')}
          hint={t('upload.formats')}
        />
        {files.map(file => (
          <StatementFileItem key={file.id} file={file} removeFile={() => removeFile(file.id)} />
        ))}
        <IconText
          icon={<LockOutlinedIcon fontSize="small" />}
          variant="caption"
          color="text.secondary"
          justifyContent="center"
          textAlign="center"
        >
          {t('upload.privacy')}
        </IconText>
      </StepContent>
      <DialogActions>
        <Button
          variant="contained"
          disabled={isReading || rows.length === 0}
          loading={flow.isComparing}
          onClick={flow.compareFiles}
        >
          {t('upload.compare')}
        </Button>
      </DialogActions>
    </>
  );
};

export default UploadStep;
