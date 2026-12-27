import { TransactionFormValues } from '@lyra/shared';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useBackgroundSave } from '@/components/features/transactions/backgroundSaveContext';
import BackgroundSaveProvider from '@/components/features/transactions/BackgroundSaveProvider';

const saveTransaction = vi.fn();

vi.mock('@/components/features/transactions/useCreateTransaction', () => ({
  useCreateTransaction: () => saveTransaction,
}));
vi.mock('@/pages/Transactions/components/Attachments/useAttachmentItems', () => ({
  useAttachmentItems: () => ({ items: [] }),
}));
vi.mock('@/components/features/transactions/CreateTransactionDialog', () => ({
  default: ({
    closeDialog,
    initialValues,
  }: {
    closeDialog: () => void;
    initialValues: TransactionFormValues;
  }) => <button onClick={closeDialog}>{`reopened ${initialValues.name}`}</button>,
}));

const SaveButton = ({ name }: { name: string }) => {
  const saveInBackground = useBackgroundSave();

  return (
    <button onClick={() => void saveInBackground?.({ name } as TransactionFormValues)}>{name}</button>
  );
};

const renderPage = () =>
  render(
    <BackgroundSaveProvider>
      <SaveButton name="Coffee" />
      <SaveButton name="Rent" />
    </BackgroundSaveProvider>
  );

const press = (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('saving a transaction after its form closed', () => {
  it('opens nothing when the save succeeds', async () => {
    saveTransaction.mockResolvedValue(true);
    renderPage();
    await press('Coffee');

    expect(saveTransaction).toHaveBeenCalledExactlyOnceWith({ name: 'Coffee' });
    expect(screen.queryByText(/reopened/)).toBeNull();
  });

  it('brings back every failed form with what was typed, one at a time', async () => {
    saveTransaction.mockResolvedValue(false);
    renderPage();
    await press('Coffee');
    await press('Rent');

    expect(screen.getAllByText(/reopened/)).toHaveLength(1);
    await press('reopened Coffee');
    await press('reopened Rent');
    expect(screen.queryByText(/reopened/)).toBeNull();
  });
});
