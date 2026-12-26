import { Typography } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getStepFooterStyle, getStepScrollStyle } from './styles';

interface OnboardingStepLayoutProps {
  title: string;
  subtitle: string;
  children?: ReactNode;
  footer: ReactNode;
}

// The answer scrolls and the main button stays pinned above the keyboard.
const OnboardingStepLayout = ({ title, subtitle, children, footer }: OnboardingStepLayoutProps) => (
  <>
    <ScrollableColumn sx={getStepScrollStyle}>
      <Column spacing={2.5}>
        <Column spacing={1}>
          <Typography variant="h5" component="h2" fontWeight={700}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        </Column>
        {children}
      </Column>
    </ScrollableColumn>
    <Column spacing={1} sx={getStepFooterStyle}>
      {footer}
    </Column>
  </>
);

export default OnboardingStepLayout;
