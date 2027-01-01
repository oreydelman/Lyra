import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import BudgetRing from '@/pages/Budgets/components/BudgetRings/BudgetRing';
import CategoryGlyph from '@/pages/Budgets/components/BudgetRings/CategoryGlyph';
import { RingItem } from '@/pages/Budgets/components/BudgetRings/ringItems';
import { HERO_RING } from '@/pages/Budgets/components/BudgetRings/styles';
import { getLeftColor } from '@/pages/Budgets/components/BudgetsList/styles';
import { useUmbrellaNote } from '@/pages/Budgets/components/BudgetsList/useUmbrellaNote';
import { describeBudgetUsage } from '@/utils/entities/budgetUsage';

interface RingHeroProps {
  item: RingItem;
  // Set when this budget runs out faster than the month does.
  daysLeft: number | null;
}

const RingHero = ({ item, daysLeft }: RingHeroProps) => {
  const { t } = useTranslation('budgets');
  const describeNote = useUmbrellaNote();
  const { name, icon, color, spent, limit, umbrella } = item;
  const usage = limit === null ? null : describeBudgetUsage(spent, limit);
  const note = umbrella && limit !== null ? describeNote(umbrella) : null;

  const findHeadline = () => {
    if (!usage) {
      return { label: t('ring.spent'), amount: spent };
    }

    if (usage.status === 'full') {
      return { label: t('usedUp'), amount: spent };
    }

    return usage.status === 'over'
      ? { label: t('ring.over'), amount: -usage.left }
      : { label: t('ring.left'), amount: usage.left };
  };

  const { label, amount } = findHeadline();

  return (
    <Column alignItems="center" aria-live="polite">
      <BudgetRing usage={usage} {...HERO_RING}>
        <Column alignItems="center">
          <CategoryGlyph icon={icon} color={color} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {label}
          </Typography>
          <CurrencyText
            value={amount}
            fontSize="1.875rem"
            lineHeight={1.2}
            fontWeight={700}
            sx={{ color: usage ? getLeftColor(usage.status) : 'text.primary' }}
          />
        </Column>
      </BudgetRing>
      <Typography component="h2" variant="h6" fontWeight={600} sx={{ mt: 1.5 }}>
        {name}
      </Typography>
      {note && (
        <Typography variant="body2" color={note.isWarning ? 'error.main' : 'text.secondary'}>
          {note.text}
        </Typography>
      )}
      {daysLeft !== null && (
        <Typography variant="body2" color="text.secondary">
          {t('ring.daysLeft', { count: daysLeft })}
        </Typography>
      )}
    </Column>
  );
};

export default RingHero;
