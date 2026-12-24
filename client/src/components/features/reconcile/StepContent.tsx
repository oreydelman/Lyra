import { DialogContent } from '@mui/material';
import { StackProps } from '@mui/material/Stack/Stack';
import { ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';


interface StepContentProps extends Omit<StackProps, 'maxHeight'> {
  children: ReactNode;
}

const StepContent = ({ children, ...props }: StepContentProps) => (
  <DialogContent sx={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
    {/* Without flexShrink 0, cards with hidden overflow squash instead of letting the column scroll. */}
    <ScrollableColumn spacing={2} minHeight={0} {...props} sx={{ '& > *': { flexShrink: 0 } }}>
      {children}
    </ScrollableColumn>
  </DialogContent>
);

export default StepContent;
