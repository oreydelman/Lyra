import { Column } from '@oreydelman/myui/layout';
import type { ComponentProps } from 'react';

/** A button, row or list that arrives and leaves in one piece. Must be inside a StepPane. */
const MovingBlock = (props: ComponentProps<typeof Column>) => (
  <Column data-piece="block" {...props} />
);

export default MovingBlock;
