import { Skeleton } from '@mui/material';
import { QuickPickChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { getSkeletonStyle } from './styles';

interface QuickChipsSkeletonProps {
  count: number;
}

const QuickChipsSkeleton = ({ count }: QuickChipsSkeletonProps) => {
  const { t } = useTranslation('transactions');

  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} variant="rounded" sx={getSkeletonStyle()}>
          <QuickPickChip label={t('quickChips.seed.coffee')} trailing="₪18" />
        </Skeleton>
      ))}
    </>
  );
};

export default QuickChipsSkeleton;
