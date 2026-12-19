import { Box, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import BalanceCard from '@/pages/Home/HeroSection/HeroPhone/BalanceCard';
import { type HeroNodeBinders } from '@/pages/Home/HeroSection/HeroPhone/heroNodes';
import LyraStrip from '@/pages/Home/HeroSection/HeroPhone/LyraStrip';
import {
  getIslandStyle,
  getScreenContentStyle,
  getScreenRedEdgeStyle,
  getScreenStyle,
  getSpecularStyle,
  getStatusTimeStyle,
} from '@/pages/Home/HeroSection/HeroPhone/styles';
import TransactionList from '@/pages/Home/HeroSection/HeroPhone/TransactionList';

interface PhoneScreenProps {
  bindNode: HeroNodeBinders['bindNode'];
  landedCount: number;
  isFinished: boolean;
}

const PhoneScreen = ({ bindNode, landedCount, isFinished }: PhoneScreenProps) => (
  <Box sx={getScreenStyle}>
    <Column sx={getScreenContentStyle}>
      <Typography aria-hidden="true" dir="ltr" sx={getStatusTimeStyle}>
        9:41
      </Typography>
      <Box aria-hidden="true" sx={getIslandStyle} />
      <BalanceCard bindNode={bindNode} />
      <LyraStrip isFinished={isFinished} />
      <TransactionList landedCount={landedCount} />
    </Column>
    <Box ref={bindNode('screenRedEdge')} aria-hidden="true" sx={getScreenRedEdgeStyle} />
    <Box aria-hidden="true" sx={getSpecularStyle} />
  </Box>
);

export default PhoneScreen;
