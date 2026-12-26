import { Card, CardContent } from '@mui/material';
import { ReactNode } from 'react';

import SectionLayout from '@/components/shared/ui/SectionLayout';

interface GoalSectionCardProps {
  title: string;
  children: ReactNode;
}

const GoalSectionCard = ({ title, children }: GoalSectionCardProps) => (
  <Card sx={{ borderRadius: 2 }}>
    <CardContent>
      <SectionLayout title={title} titleProps={{ variant: 'subtitle2', fontWeight: undefined }}>
        {children}
      </SectionLayout>
    </CardContent>
  </Card>
);

export default GoalSectionCard;
