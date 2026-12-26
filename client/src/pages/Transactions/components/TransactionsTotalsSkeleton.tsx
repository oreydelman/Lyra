import SkeletonText from '@/components/shared/ui/SkeletonText';
import TransactionsTotalsLayout, {
  TOTAL_TEXT,
} from '@/pages/Transactions/components/TransactionsTotalsLayout';

const amount = <SkeletonText {...TOTAL_TEXT} sample="+₪10,000" />;

const TransactionsTotalsSkeleton = () => (
  <TransactionsTotalsLayout income={amount} expenses={amount} net={amount} />
);

export default TransactionsTotalsSkeleton;
