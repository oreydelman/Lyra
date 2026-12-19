import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getEmbedStyle } from '@/pages/PublicCalculators/styles';

interface CalculatorEmbedProps {
  children: ReactNode;
  hasFixedHeight?: boolean;
}

// The net salary layout fills its parent's height, so on wide screens it needs a definite one.
const CalculatorEmbed = ({ children, hasFixedHeight = false }: CalculatorEmbedProps) => (
  <Column sx={getEmbedStyle(hasFixedHeight)}>{children}</Column>
);

export default CalculatorEmbed;
