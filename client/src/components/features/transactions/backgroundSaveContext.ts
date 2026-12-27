import { TransactionFormValues } from '@lyra/shared';
import { createContext, useContext } from 'react';

type SaveInBackground = (data: TransactionFormValues) => Promise<void>;

export const BackgroundSaveContext = createContext<SaveInBackground | undefined>(undefined);

export const useBackgroundSave = () => useContext(BackgroundSaveContext);
