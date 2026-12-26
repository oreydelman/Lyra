import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import UploadDropzone from '@/pages/Import/steps/upload/UploadDropzone';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/hooks/common/useIsSmallScreen', () => ({ useIsSmallScreen: () => false }));

const renderDropzone = (file: File | null) =>
  render(
    <UploadDropzone
      file={file}
      isDragging={false}
      isLoading={false}
      detectedFormat={null}
      onProcessFile={vi.fn()}
      onDragStateChange={vi.fn()}
      onClear={vi.fn()}
    />
  );

describe('the banks and card companies on the upload box', () => {
  afterEach(cleanup);

  it('are listed before a file is chosen', () => {
    renderDropzone(null);

    expect(screen.getByText('importWizard.upload.sources.cards')).toBeTruthy();
    expect(screen.getByText('importWizard.upload.sources.banks')).toBeTruthy();
  });

  it('make way for the chosen file', () => {
    renderDropzone(new File(['a'], 'statement.csv'));

    expect(screen.queryByText('importWizard.upload.sources.cards')).toBeNull();
    expect(screen.getByText('statement.csv')).toBeTruthy();
  });
});
