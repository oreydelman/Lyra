import { Box, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

const STEP_LABELS = ['onboarding.steps.balance', 'onboarding.steps.billingDay'];

interface OnboardingStepBarProps {
  activeStep: number;
}

// Lyra-only: MyUI has no step indicator.
const OnboardingStepBar = ({ activeStep }: OnboardingStepBarProps) => {
  const { t } = useTranslation('user');

  return (
    <Row spacing={1} component="ol" sx={{ listStyle: 'none', m: 0, px: 3, pt: 1 }}>
      {STEP_LABELS.map((labelKey, index) => {
        const isReached = index <= activeStep;

        return (
          <Column
            key={labelKey}
            component="li"
            spacing={1}
            flex={1}
            aria-current={index === activeStep ? 'step' : undefined}
          >
            <Box
              sx={{ height: 4, borderRadius: 2, bgcolor: isReached ? 'primary.main' : 'divider' }}
            />
            <Typography variant="caption" color={isReached ? 'primary' : 'text.secondary'}>
              {t(labelKey)}
            </Typography>
          </Column>
        );
      })}
    </Row>
  );
};

export default OnboardingStepBar;
