import { Column } from '@oreydelman/myui/layout';

import SectionLayout from '@/components/shared/ui/SectionLayout';
import FoldAway from '@/pages/Categories/MoveExpenses/FoldAway';
import { ExpenseMonth } from '@/pages/Categories/MoveExpenses/groupByMonth';
import MovableExpenseRow from '@/pages/Categories/MoveExpenses/MovableExpenseRow';
import { getExpenseListStyle, MONTH_SECTION } from '@/pages/Categories/MoveExpenses/styles';
import { formatMonthTitle } from '@/utils/entities/categoryTrends';

interface ExpenseMonthSectionProps {
  month: ExpenseMonth;
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
}

const ExpenseMonthSection = ({ month, selectedIds, onToggle }: ExpenseMonthSectionProps) => (
  <SectionLayout {...MONTH_SECTION} sx={{ pb: 2 }} title={formatMonthTitle(month.period)}>
    <Column sx={getExpenseListStyle()}>
      <FoldAway
        items={month.expenses.map(expense => ({
          key: expense._id,
          content: (
            <MovableExpenseRow
              expense={expense}
              isSelected={selectedIds.has(expense._id)}
              onToggle={() => onToggle(expense._id)}
            />
          ),
        }))}
      />
    </Column>
  </SectionLayout>
);

export default ExpenseMonthSection;
