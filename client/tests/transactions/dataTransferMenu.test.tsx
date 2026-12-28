import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import DataTransferMenu from '@/pages/Transactions/DataTransferMenu';

const navigate = vi.fn();
const exportMonth = vi.fn();
let transactions: unknown[] = [];

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('react-router-dom', () => ({ useNavigate: () => navigate }));
vi.mock('@/hooks/entities/useTransactions', () => ({ useTransactions: () => ({ transactions }) }));
vi.mock('@/hooks/useExportTransactions', () => ({
  useExportTransactions: () => ({ mutate: exportMonth, isPending: false }),
}));

const openMenu = () => {
  render(<DataTransferMenu selectedMonth={dayjs('2026-12-01')} />);
  fireEvent.click(screen.getByRole('button', { name: 'dataTransfer.title' }));
};

describe('the import and export menu on phones', () => {
  beforeEach(() => {
    navigate.mockReset();
    exportMonth.mockReset();
    transactions = [{}];
  });

  afterEach(cleanup);

  it('opens the import page', () => {
    openMenu();
    fireEvent.click(screen.getByRole('menuitem', { name: 'dataTransfer.import' }));

    expect(navigate).toHaveBeenCalledWith('/transactions/import');
  });

  it('exports the month on screen', () => {
    openMenu();
    fireEvent.click(screen.getByRole('menuitem', { name: 'dataTransfer.export' }));

    expect(exportMonth).toHaveBeenCalledWith('2026-12');
  });

  it('keeps import available in a month with nothing to export', () => {
    transactions = [];
    openMenu();

    const isDisabled = (name: string) =>
      screen.getByRole('menuitem', { name }).getAttribute('aria-disabled') === 'true';

    expect(isDisabled('dataTransfer.export')).toBe(true);
    expect(isDisabled('dataTransfer.import')).toBe(false);
  });
});
