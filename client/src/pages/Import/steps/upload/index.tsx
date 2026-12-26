import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ChangeEvent, ReactNode, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useImportWizard } from '@/pages/Import/ImportWizardContext';

import DoneContent from './DoneContent';
import ErrorContent from './ErrorContent';
import ReadingContent from './ReadingContent';
import StartContent from './StartContent';
import { BOX_WIDTH, UploadTone } from './styles';
import SupportedBanks from './SupportedBanks';
import SupportLink from './SupportLink';
import UploadAnnouncer from './UploadAnnouncer';
import UploadBox from './UploadBox';
import UploadPreview from './UploadPreview';
import { useFilePreview } from './useFilePreview';
import { usePageFileDrop } from './usePageFileDrop';

const UploadStep = () => {
  const { t } = useTranslation('transactions');
  const { file, preview } = useImportWizard();
  const { readFile, readingName, problem } = useFilePreview();
  const isDragging = usePageFileDrop(readFile);
  const inputRef = useRef<HTMLInputElement>(null);

  const openPicker = () => inputRef.current?.click();

  const readPickedFile = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    // Without this, picking the same file again after an error fires no change event.
    event.target.value = '';

    if (picked) {
      readFile(picked);
    }
  };

  const renderBox = (tone: UploadTone, contentKey: string, content: ReactNode) => (
    <UploadBox tone={tone} contentKey={contentKey} onPick={openPicker}>
      {content}
    </UploadBox>
  );

  const start = <StartContent isDragging={isDragging} onPick={openPicker} />;
  const isReading = readingName !== null;
  const done = !problem && file && preview ? { file, preview } : null;

  const box = () => {
    if (isDragging) {
      return renderBox('dragging', 'start', start);
    }

    if (isReading) {
      return renderBox('idle', 'reading', <ReadingContent fileName={readingName} />);
    }

    if (problem) {
      return renderBox('error', problem, <ErrorContent problem={problem} onPick={openPicker} />);
    }

    if (done) {
      return renderBox(
        'done',
        `done-${done.file.name}`,
        <DoneContent
          rowCount={done.preview.rowCount}
          fileName={done.file.name}
          onPick={openPicker}
        />
      );
    }

    return renderBox('idle', 'start', start);
  };

  const announcement = () => {
    if (isReading) {
      return `${t('importWizard.upload.reading')} ${readingName}`;
    }

    return done
      ? `${t('importWizard.upload.rowCount', { count: done.preview.rowCount })} ${done.file.name}`
      : '';
  };

  return (
    <ScrollableColumn
      flex={1}
      minHeight={0}
      alignItems="center"
      sx={{ pl: 0, pr: 0, pt: 0, pb: 1, scrollbarGutter: 'stable both-edges' }}
    >
      <Column spacing={3} width="100%" maxWidth={BOX_WIDTH} flexShrink={0}>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.csv"
          hidden
          onChange={readPickedFile}
        />
        {box()}
        {problem && !isReading && <SupportLink problem={problem} />}
        {done && !isReading ? <UploadPreview preview={done.preview} /> : <SupportedBanks />}
      </Column>
      <UploadAnnouncer
        status={announcement()}
        alert={
          problem && !isReading
            ? `${t(`importWizard.problem.${problem}.title`)}. ${t(`importWizard.problem.${problem}.tip`)}`
            : ''
        }
      />
    </ScrollableColumn>
  );
};

export default UploadStep;
