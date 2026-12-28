import { ImportFailureReason } from '@lyra/shared';
import { useEffect, useRef, useState } from 'react';

import { useImportFailureTracking } from '@/hooks/analytics/useImportFailureTracking';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import {
  reasonForRejectedFile,
  reasonForServerMessage,
} from '@/pages/Import/utils/importFailureReason';
import {
  ImportProblem,
  problemForFailedPreview,
  problemForReason,
  serverMessageOf,
} from '@/pages/Import/utils/importProblem';

import { startReadingIndicator } from './readingIndicator';
import { requestPreview, toWizardRows } from './requestPreview';

export const useFilePreview = () => {
  const { setFile, setPreview, setRows, setCanProceed, preview } = useImportWizard();
  const [readingName, setReadingName] = useState<string | null>(null);
  const [problem, setProblem] = useState<ImportProblem | null>(null);
  const latestRead = useRef(0);
  const trackImportFailure = useImportFailureTracking();

  useEffect(() => {
    if (preview && preview.rowCount > 0) {
      setCanProceed(true);
    }
  }, [preview, setCanProceed]);

  const rejectFile = (next: ImportProblem, reason: ImportFailureReason) => {
    setFile(null);
    setPreview(null);
    setRows([]);
    setCanProceed(false);
    setReadingName(null);
    setProblem(next);
    trackImportFailure(reason);
  };

  const readFile = async (file: File) => {
    const read = ++latestRead.current;
    const isReplaced = () => read !== latestRead.current;
    const rejection = reasonForRejectedFile(file);

    if (rejection) {
      rejectFile(problemForReason(rejection), rejection);
      return;
    }

    setCanProceed(false);

    const settleReading = startReadingIndicator(() => {
      if (!isReplaced()) {
        setReadingName(file.name);
      }
    });
    const outcome = await requestPreview(file);
    await settleReading();

    if (isReplaced()) {
      return;
    }

    if ('error' in outcome) {
      const reason = reasonForServerMessage(serverMessageOf(outcome.error));
      rejectFile(problemForFailedPreview(outcome.error, reason), reason);
      return;
    }

    if (outcome.preview.rowCount === 0) {
      rejectFile('noRows', 'no_rows');
      return;
    }

    setFile(file);
    setPreview(outcome.preview);
    setRows(toWizardRows(outcome.preview));
    setReadingName(null);
    setProblem(null);
    setCanProceed(true);
  };

  return { readFile, readingName, problem };
};
