import { Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import GoalSectionCard from '@/pages/Goals/GoalDetail/GoalSectionCard';
import { CONTRIBUTION_ROW } from '@/pages/Goals/GoalDetail/styles';
import { formatGoalAmount, formatLocalizedMonth } from '@/pages/Goals/utils/goalFormatters';

interface ContributionsListProps {
  contributionsByMonth: Array<{ month: string; amount: number }>;
  goalCategoryName: string;
}

const sortByMonthDescending = (entries: Array<{ month: string; amount: number }>) =>
  [...entries].sort((a, b) => b.month.localeCompare(a.month));

const formatSignedAmount = (amount: number): string =>
  `${amount >= 0 ? '+' : '-'}${formatGoalAmount(Math.abs(amount))} ₪`;

const ContributionsList = ({ contributionsByMonth, goalCategoryName }: ContributionsListProps) => {
  const { t, i18n } = useTranslation('goals');
  const sorted = useMemo(() => sortByMonthDescending(contributionsByMonth), [contributionsByMonth]);

  return (
    <GoalSectionCard title={t('contributions.title')}>
      {sorted.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('contributions.empty', { name: goalCategoryName })}
        </Typography>
      ) : (
        <Column divider={<Divider />}>
          {sorted.map(({ month, amount }) => (
            <ListRowLayout
              key={month}
              {...CONTRIBUTION_ROW}
              title={formatLocalizedMonth(`${month}-01`, i18n.language)}
              value={
                <Typography
                  component="span"
                  variant="inherit"
                  color={amount >= 0 ? 'success.main' : 'error.main'}
                >
                  {formatSignedAmount(amount)}
                </Typography>
              }
            />
          ))}
        </Column>
      )}
    </GoalSectionCard>
  );
};

export default ContributionsList;
