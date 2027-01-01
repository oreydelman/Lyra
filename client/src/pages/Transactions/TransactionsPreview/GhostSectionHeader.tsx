import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { getAmountToSetAside } from '@/pages/Transactions/TransactionsPreview/getAmountToSetAside';
import { DAY_HEADER_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import type { GhostContributionDto } from '@/types/Goal';

interface GhostSectionHeaderProps {
  ghosts: GhostContributionDto[];
  isShort?: boolean;
}

const GhostSectionHeader = ({ ghosts, isShort = false }: GhostSectionHeaderProps) => {
  const { t } = useTranslation('goals');
  const total = ghosts.reduce((sum, ghost) => sum + getAmountToSetAside(ghost), 0);

  return (
    <ListRowLayout
      {...DAY_HEADER_ROW}
      title={t(isShort ? 'ghosts.sectionShort' : 'ghosts.section')}
      value={<CurrencyText variant="inherit" value={total} />}
    />
  );
};

export default GhostSectionHeader;
