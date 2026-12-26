import { Column } from '@oreydelman/myui/layout';
import { useEffect, useState } from 'react';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useImportFailureTracking } from '@/hooks/analytics/useImportFailureTracking';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE } from '@/pages/Import/constants/upload';
import ImportProblemAlert from '@/pages/Import/ImportProblemAlert';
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
import {
  reasonForRejectedExtension,
  reasonForServerMessage,
} from '@/pages/Import/utils/importFailureReason';
import {
  ImportProblem,
  problemForFailedPreview,
  problemForReason,
  serverMessageOf,
} from '@/pages/Import/utils/importProblem';

const UploadStep = () => {
  const { setFile, setPreview, setRows, setCanProceed, file, preview } = useImportWizard();
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [problem, setProblem] = useState<ImportProblem | null>(null);
  const trackImportFailure = useImportFailureTracking();

  useEffect(() => {
    if (preview && preview.rowCount > 0) {
      setCanProceed(true);
    }
  }, [preview, setCanProceed]);

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setCanProceed(false);
  };

  const processFile = async (picked: File) => {
    const ext = picked.name.slice(picked.name.lastIndexOf('.')).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      const reason = reasonForRejectedExtension(ext);

      setProblem(problemForReason(reason));
      trackImportFailure(reason);
      return;
    }

    if (picked.size > MAX_FILE_SIZE) {
      setProblem('tooBig');
      trackImportFailure('too_big');
      return;
    }

    setFile(picked);
    setProblem(null);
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
        clearFile();
        setProblem('noRows');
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
      const reason = reasonForServerMessage(serverMessageOf(err));

      clearFile();
      setProblem(problemForFailedPreview(err, reason));
      trackImportFailure(reason);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Column spacing={3} flex={1}>
      {problem && <ImportProblemAlert problem={problem} onClose={() => setProblem(null)} />}
      <UploadDropzone
        file={file}
        isDragging={isDragging}
        isLoading={isLoading}
        detectedFormat={preview?.format ?? null}
        onProcessFile={processFile}
        onDragStateChange={setIsDragging}
        onClear={clearFile}
      />
      {isLoading && <UploadPreviewSkeleton />}
      {!isLoading && preview && preview.rowCount > 0 && <UploadPreview preview={preview} />}
      {!file && <OtherBankNote />}
    </Column>
  );
};

export default UploadStep;
