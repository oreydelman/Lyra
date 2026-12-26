import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import BackButton from '@/components/features/users/SettingsModal/BackButton';
import { getSettingsHeaderStyle } from '@/pages/Settings/styles';

interface SettingsPageFrameProps {
  title: string;
  goBack: () => void;
  isHidden?: boolean;
  children: ReactNode;
}

const SettingsPageFrame = ({ title, goBack, isHidden, children }: SettingsPageFrameProps) => (
  <Column sx={{ height: '100%', visibility: isHidden ? 'hidden' : 'visible' }}>
    <Row spacing={1} alignItems="center" sx={getSettingsHeaderStyle()}>
      <BackButton goBack={goBack} />
      <Typography variant="h6" component="h1" fontWeight={700}>
        {title}
      </Typography>
    </Row>
    {children}
  </Column>
);

export default SettingsPageFrame;
