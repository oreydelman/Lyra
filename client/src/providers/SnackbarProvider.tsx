import { createContext, ReactNode, useContext, useState } from 'react';

import RingToast from '@/components/shared/feedback/RingToast/RingToast';
import { ToastContent, ToastSubject } from '@/components/shared/feedback/RingToast/types';
import { BudgetAfterExpense } from '@/utils/entities/budgetAfterExpense';

interface SnackbarContextValue {
  alertSuccess: (message: string, subject?: ToastSubject) => void;
  alertError: (message: string) => void;
  // Part of it worked, or one thing is missing before it can.
  alertWarning: (message: string) => void;
  // There is no room for more. The icon says of what.
  alertLimit: (message: string, icon: string) => void;
  alertInfo: (message: string, subject?: ToastSubject) => void;
  alertBudget: (budget: BudgetAfterExpense) => void;
}

interface ShownToast {
  key: number;
  content: ToastContent;
}

const SnackbarContext = createContext<SnackbarContextValue | undefined>(undefined);

export const SnackbarProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<ShownToast | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const show = (content: ToastContent) => {
    setToast(previous => ({ key: (previous?.key ?? 0) + 1, content }));
    setIsOpen(true);
  };

  const value: SnackbarContextValue = {
    alertSuccess: (message, subject) => show({ tone: 'success', message, ...subject }),
    alertError: message => show({ tone: 'error', message }),
    alertWarning: message => show({ tone: 'warning', message }),
    alertLimit: (message, icon) => show({ tone: 'limit', message, icon }),
    alertInfo: (message, subject) => show({ tone: 'info', message, ...subject }),
    alertBudget: budget => show({ budget }),
  };

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      {toast && (
        <RingToast
          isOpen={isOpen}
          toastKey={toast.key}
          content={toast.content}
          close={() => setIsOpen(false)}
        />
      )}
    </SnackbarContext.Provider>
  );
};

export const useSnackbar = () => {
  const ctx = useContext(SnackbarContext);

  if (!ctx) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }

  return ctx;
};
