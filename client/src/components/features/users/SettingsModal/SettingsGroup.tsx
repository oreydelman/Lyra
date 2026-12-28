import { Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getSettingsCardStyle } from '@/components/features/users/SettingsModal/styles';

interface SettingsGroupProps {
  title: string;
  children: ReactNode;
}

// MyUI's SettingsGroup is a plain list; this design puts each group on its own card.
const SettingsGroup = ({ title, children }: SettingsGroupProps) => (
  <Column spacing={1}>
    <Typography variant="subtitle2" component="h3" fontWeight={700} color="text.secondary">
      {title}
    </Typography>
    <Column divider={<Divider />} sx={getSettingsCardStyle()}>
      {children}
    </Column>
  </Column>
);

export default SettingsGroup;
