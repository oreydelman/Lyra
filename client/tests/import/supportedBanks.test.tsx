import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import SupportedBanks from '@/pages/Import/steps/upload/SupportedBanks';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

describe('the banks under the upload box', () => {
  afterEach(cleanup);

  it('opens the note about other banks in place, and closes it again', () => {
    render(<SupportedBanks />);
    const link = screen.getByRole('button', { name: 'importWizard.upload.otherBankLink' });

    expect(screen.queryByText('importWizard.upload.otherBankText')).toBeNull();

    fireEvent.click(link);
    expect(screen.getByText('importWizard.upload.otherBankText')).toBeTruthy();
    expect(link.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(link);
    expect(screen.queryByText('importWizard.upload.otherBankText')).toBeNull();
  });
});
