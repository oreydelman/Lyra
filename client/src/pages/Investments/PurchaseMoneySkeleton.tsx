import SkeletonText from '@/components/shared/ui/SkeletonText';

// One line, because purchases are in shekels by default. Only dollar ones have a second line.
const PurchaseMoneySkeleton = ({ width }: { width: number }) => (
  <SkeletonText sx={{ fontSize: 'inherit' }} width={width} />
);

export default PurchaseMoneySkeleton;
