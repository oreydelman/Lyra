import { CardGridSkeleton } from '@oreydelman/myui/ui';

const AccountsSkeleton = () => (
  <CardGridSkeleton count={6} cardHeight={112} columns={{ xs: 2, md: 3 }} />
);

export default AccountsSkeleton;
