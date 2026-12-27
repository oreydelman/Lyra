import { TransactionFormValues } from '@lyra/shared';
import { ReactNode, useState } from 'react';

import { BackgroundSaveContext } from '@/components/features/transactions/backgroundSaveContext';
import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import { useCreateTransaction } from '@/components/features/transactions/useCreateTransaction';
import { useAttachmentItems } from '@/pages/Transactions/components/Attachments/useAttachmentItems';

interface FailedSave {
  id: number;
  values: TransactionFormValues;
}

interface BackgroundSaveProviderProps {
  children: ReactNode;
}

const BackgroundSaveProvider = ({ children }: BackgroundSaveProviderProps) => {
  const attachments = useAttachmentItems({});
  const saveTransaction = useCreateTransaction(attachments);
  const [failedSaves, setFailedSaves] = useState<FailedSave[]>([]);
  const [saveToRetry] = failedSaves;

  const saveInBackground = async (values: TransactionFormValues) => {
    const isSaved = await saveTransaction(values);

    if (!isSaved) {
      setFailedSaves(current => [...current, { id: Date.now(), values }]);
    }
  };

  const dropFailedSave = () => setFailedSaves(current => current.slice(1));

  return (
    <BackgroundSaveContext.Provider value={saveInBackground}>
      {children}
      {saveToRetry && (
        <CreateTransactionDialog
          key={saveToRetry.id}
          isOpen
          closeDialog={dropFailedSave}
          initialValues={saveToRetry.values}
        />
      )}
    </BackgroundSaveContext.Provider>
  );
};

export default BackgroundSaveProvider;
