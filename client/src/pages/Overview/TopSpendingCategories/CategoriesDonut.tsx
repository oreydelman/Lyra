import { Typography } from '@mui/material';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import { useAuth } from '@/providers/AuthProvider';
import { formatCurrency } from '@/utils/currency';

interface CategoriesDonutProps {
  data: { id: string; name: string; amount: number; color: string }[];
}

const DONUT_HEIGHT = 170;
const ANIMATION_MS = 350;

const CategoriesDonut = ({ data }: CategoriesDonutProps) => {
  const { user } = useAuth();
  const formatAmount = (value: number) => formatCurrency(value, user?.displayCurrency ?? 'ILS');

  return (
    <Column alignItems="center" justifyContent="center" spacing={2} sx={{ width: '100%' }}>
      <ResponsiveContainer width="100%" height={DONUT_HEIGHT} style={{ direction: 'ltr' }}>
        <PieChart>
          <Pie
            data={data}
            dataKey="amount"
            nameKey="name"
            innerRadius="58%"
            outerRadius="95%"
            paddingAngle={data.length > 1 ? 2 : 0}
            stroke="none"
            animationDuration={ANIMATION_MS}
          >
            {data.map(item => (
              <Cell key={item.id} fill={item.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value, name) => [formatAmount(Number(value)), name]} />
        </PieChart>
      </ResponsiveContainer>
      <Row flexWrap="wrap" justifyContent="center" columnGap={1.5} rowGap={0.5}>
        {data.map(item => (
          <Row key={item.id} alignItems="center" columnGap={0.5}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
            <Typography variant="caption" color="text.secondary">
              {item.name}
            </Typography>
          </Row>
        ))}
      </Row>
    </Column>
  );
};

export default CategoriesDonut;
