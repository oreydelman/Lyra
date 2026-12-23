import { Column } from '@oreydelman/myui/layout';

import { getPanelStyle } from '@/pages/Blog/CreditCardBillingCycle/visuals/styles';
import Timeline from '@/pages/Blog/CreditCardBillingCycle/visuals/Timeline';
import { TimelineContent } from '@/pages/Blog/CreditCardBillingCycle/visuals/types';
import { useVisualContent } from '@/pages/Blog/CreditCardBillingCycle/visuals/useVisualContent';

interface TimelineGroupProps {
  contentKey: string;
}

const TimelineGroup = ({ contentKey }: TimelineGroupProps) => {
  const timelines = useVisualContent<TimelineContent[]>(contentKey);

  return (
    <Column spacing={4} sx={getPanelStyle()}>
      {timelines.map(timeline => (
        <Timeline key={timeline.title} timeline={timeline} />
      ))}
    </Column>
  );
};

export default TimelineGroup;
