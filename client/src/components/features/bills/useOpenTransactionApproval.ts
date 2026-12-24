import { usePendingBills } from '@/hooks/entities/useBills';
import { useBillApproval } from '@/providers/BillApprovalProvider';
import { TransactionDto } from '@/types/Transaction';

export const useOpenTransactionApproval = () => {
  const openBillApproval = useBillApproval();
  const { pendingBills } = usePendingBills();

  return (transaction: TransactionDto) => {
    const bill = pendingBills.find(pending => pending.transactionId === transaction._id);

    openBillApproval({
      transactionId: transaction._id,
      name: transaction.name,
      billType: null,
      amount: transaction.amount,
      date: transaction.date ?? transaction.createdAt,
      createdAt: transaction.createdAt,
      ...bill,
      attachments: transaction.attachments,
    });
  };
};
