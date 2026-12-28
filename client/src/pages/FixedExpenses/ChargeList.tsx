import { Divider } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import ChargeRow from '@/pages/FixedExpenses/ChargeRow';
import { FixedExpenseDto } from '@/types/FixedExpense';

interface ChargeListProps {
  items: FixedExpenseDto[];
  onEdit: (item: FixedExpenseDto) => void;
  onCancel: (item: FixedExpenseDto) => void;
}

const ChargeList = ({ items, onEdit, onCancel }: ChargeListProps) => (
  <Column divider={<Divider />}>
    {items.map(item => (
      <ChargeRow key={item._id} item={item} onEdit={onEdit} onCancel={onCancel} />
    ))}
  </Column>
);

export default ChargeList;
