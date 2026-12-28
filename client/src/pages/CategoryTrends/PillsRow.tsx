import { Row } from '@oreydelman/myui/layout';
import { ReactNode, Ref } from 'react';

interface PillsRowProps {
  ref?: Ref<HTMLDivElement>;
  ariaLabel?: string;
  children: ReactNode;
}

const PillsRow = ({ ref, ariaLabel, children }: PillsRowProps) => (
  <Row
    ref={ref}
    role="group"
    aria-label={ariaLabel}
    spacing={1}
    sx={{
      overflowX: 'auto',
      cursor: 'grab',
      pb: 0.5,
      scrollbarWidth: 'none',
      '&::-webkit-scrollbar': { display: 'none' },
    }}
  >
    {children}
  </Row>
);

export default PillsRow;
