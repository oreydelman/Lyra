import { Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import FoldAway from '@/components/shared/ui/FoldAway';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import RingGrid from '@/pages/Budgets/components/BudgetRings/RingGrid';
import RingHero from '@/pages/Budgets/components/BudgetRings/RingHero';
import RingHeroDetails from '@/pages/Budgets/components/BudgetRings/RingHeroDetails';
import { toRingItem, toSubRingItem } from '@/pages/Budgets/components/BudgetRings/ringItems';
import { revealElement } from '@/pages/Budgets/components/revealElement';
import { BudgetListItem, UmbrellaBudgetItem, UnbudgetedCategory } from '@/utils/entities/budget';
import { BudgetInsight } from '@/utils/entities/budgetInsights';

interface BudgetRingsProps {
  budgeted: BudgetListItem[];
  umbrellasWithoutBudget: UmbrellaBudgetItem[];
  unbudgeted: UnbudgetedCategory[];
  insights: BudgetInsight[];
  daysLeft: number;
}

const BudgetRings = ({
  budgeted,
  umbrellasWithoutBudget,
  unbudgeted,
  insights,
  daysLeft,
}: BudgetRingsProps) => {
  const { t } = useTranslation('budgets');
  const getCategoryName = useCategoryName();
  const heroRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState(insights[0]?.categoryId);

  const budgetItems = budgeted.map(toRingItem);
  const unbudgetedItems = [
    ...umbrellasWithoutBudget.map(toRingItem),
    ...unbudgeted.map(({ category, spent }) => ({
      id: category._id,
      name: getCategoryName(category),
      icon: category.icon,
      color: category.color,
      spent,
      limit: null,
      umbrella: null,
      isGeneral: false,
    })),
  ];
  const topItems = [...budgetItems, ...unbudgetedItems];
  const listSubs = (umbrella: UmbrellaBudgetItem | null) => umbrella?.subs.map(toSubRingItem) ?? [];

  const parent = topItems.find(({ umbrella }) =>
    listSubs(umbrella).some(({ id }) => id === selectedId)
  );
  const selected =
    [...topItems, ...listSubs(parent?.umbrella ?? null)].find(({ id }) => id === selectedId) ??
    topItems[0];
  const openUmbrella = parent ?? (selected.umbrella ? selected : null);
  const selectedIds = [selected.id, ...(parent ? [parent.id] : [])];
  const isFast = insights.some(
    ({ kind, categoryId }) => kind === 'fast' && categoryId === selected.id
  );

  const select = (id: string) => {
    setSelectedId(id);
    revealElement(heroRef.current);
  };

  return (
    <Column spacing={1.5}>
      <Column ref={heroRef} sx={{ scrollMarginTop: 72 }}>
        <RingHero item={selected} daysLeft={isFast ? daysLeft : null} />
        <RingHeroDetails key={selected.id} item={selected} />
        <FoldAway
          items={
            openUmbrella
              ? [
                  {
                    key: openUmbrella.id,
                    content: (
                      <RingGrid
                        items={listSubs(openUmbrella.umbrella)}
                        selectedIds={selectedIds}
                        select={select}
                      />
                    ),
                  },
                ]
              : []
          }
        />
      </Column>
      <Divider />
      <RingGrid items={budgetItems} selectedIds={selectedIds} select={select} />
      {unbudgetedItems.length > 0 && (
        <Column component="section" spacing={0.5} sx={{ pt: 1 }}>
          <Typography component="h2" variant="body2" color="text.secondary" textAlign="center">
            {t('unbudgeted')}
          </Typography>
          <RingGrid items={unbudgetedItems} selectedIds={selectedIds} select={select} />
        </Column>
      )}
    </Column>
  );
};

export default BudgetRings;
