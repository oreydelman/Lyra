import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Alert } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useImportFailureTracking } from '@/hooks/analytics/useImportFailureTracking';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE } from '@/pages/Import/constants/upload';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import OtherBankNote from '@/pages/Import/steps/upload/OtherBankNote';
import UploadDropzone from '@/pages/Import/steps/upload/UploadDropzone';
import UploadPreview from '@/pages/Import/steps/upload/UploadPreview';
import UploadPreviewSkeleton from '@/pages/Import/steps/upload/UploadPreviewSkeleton';
import {
  ImportPreview,
  SINGLE_CARD_KEY,
  UNKNOWN_CARD_KEY,
  WizardRow,
} from '@/pages/Import/types/importWizard';
import { resolveErrorKey } from '@/pages/Import/utils/import';
import {
  reasonForRejectedExtension,
  reasonForServerMessage,
} from '@/pages/Import/utils/importFailureReason';

const UploadStep = () => {
  const { t } = useTranslation('transactions');
  const { setFile, setPreview, setRows, setCanProceed, file, preview } = useImportWizard();
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const trackImportFailure = useImportFailureTracking();

  useEffect(() => {
    if (preview && preview.rowCount > 0) {
      setCanProceed(true);
    }
  }, [preview, setCanProceed]);

  const processFile = async (picked: File) => {
    const ext = picked.name.slice(picked.name.lastIndexOf('.')).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setErrorKey('importWizard.upload.error.unsupported');
      trackImportFailure(reasonForRejectedExtension(ext));
      return;
    }

    if (picked.size > MAX_FILE_SIZE) {
      setErrorKey('importWizard.upload.error.generic');
      trackImportFailure('too_big');
      return;
    }

    setFile(picked);
    setErrorKey(null);
    setIsLoading(true);
    setCanProceed(false);

    try {
      const body = new FormData();
      body.append('file', picked);

      const { data: res } = await api.post<{
        success: boolean;
        data: ImportPreview;
        error?: string;
      }>(API_ROUTES.IMPORT_PREVIEW, body);

      const result = res.data;

      if (result.rowCount === 0) {
        setErrorKey('importWizard.upload.error.noData');
        trackImportFailure('no_rows');
        return;
      }

      setPreview(result);

      const hasCardColumn = result.cards.length > 0;

      setRows(
        result.rows.map(
          (row): WizardRow => ({
            date: row.date,
            name: row.name,
            amount: row.amount,
            card: hasCardColumn ? row.card ?? UNKNOWN_CARD_KEY : SINGLE_CARD_KEY,
            selected: false,
            categoryId: null,
          })
        )
      );
      setCanProceed(true);
    } catch (err: unknown) {
      const msg =
        err !== null &&
        typeof err === 'object' &&
        'response' in err &&
        (err as { response?: { data?: { error?: string } } }).response?.data?.error
          ? (err as { response: { data: { error: string } } }).response.data.error
          : '';
      setErrorKey(resolveErrorKey(msg));
      trackImportFailure(reasonForServerMessage(msg));
    } finally {
      setIsLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null as never);
    setCanProceed(false);
  };

  return (
    <Column spacing={3} flex={1}>
      <UploadDropzone
        file={file}
        isDragging={isDragging}
        isLoading={isLoading}
        detectedFormat={preview?.format ?? null}
        onProcessFile={processFile}
        onDragStateChange={setIsDragging}
        onClear={clearFile}
      />
      {errorKey && (
        <Alert severity="error" icon={<WarningAmberIcon />} onClose={() => setErrorKey(null)}>
          {t(errorKey)}
        </Alert>
      )}
      {isLoading && <UploadPreviewSkeleton />}
      {!isLoading && preview && preview.rowCount > 0 && <UploadPreview preview={preview} />}
      {!file && <OtherBankNote />}
    </Column>
  );
};

export default UploadStep;
