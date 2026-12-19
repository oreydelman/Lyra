import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { useAuth } from '@/providers/AuthProvider';
import { formatCurrency } from '@/utils/currency';

interface CategoriesDonutProps {
  data: { id: string; name: string; amount: number; color: string }[];
}

const CategoriesDonut = ({ data }: CategoriesDonutProps) => {
  const { user } = useAuth();
  const formatAmount = (value: number) => formatCurrency(value, user?.displayCurrency ?? 'ILS');

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="amount"
          nameKey="name"
          innerRadius="55%"
          outerRadius="85%"
          paddingAngle={2}
          stroke="none"
        >
          {data.map(item => (
            <Cell key={item.id} fill={item.color} />
          ))}
        </Pie>
        <Tooltip formatter={value => formatAmount(Number(value))} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default CategoriesDonut;
