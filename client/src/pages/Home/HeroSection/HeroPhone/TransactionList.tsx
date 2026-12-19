import { Box } from '@mui/material';

import { DEMO_EVENTS } from '@/pages/Home/HeroSection/HeroPhone/demoTimeline';
import { getListStyle, getRowSlotStyle } from '@/pages/Home/HeroSection/HeroPhone/styles';
import TransactionRow from '@/pages/Home/HeroSection/HeroPhone/TransactionRow';

interface TransactionListProps {
  landedCount: number;
}

const TransactionList = ({ landedCount }: TransactionListProps) => {
  const newestFirst = DEMO_EVENTS.slice(0, landedCount).reverse();

  return (
    <Box sx={getListStyle}>
      {newestFirst.map((event, index) => (
        <Box key={event.id} sx={getRowSlotStyle(index)}>
          <TransactionRow event={event} />
        </Box>
      ))}
    </Box>
  );
};

export default TransactionList;
