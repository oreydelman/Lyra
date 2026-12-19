import { Button, Paper, SxProps, Theme, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getStepTextStyle } from '@/components/features/tour/styles';

export interface TourStepCardProps {
  title: string;
  body: string;
  position: number;
  total: number;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  skipTour: () => void;
  sx?: SxProps<Theme>;
}

const TourStepCard = ({
  title,
  body,
  position,
  total,
  goToNextStep,
  goToPreviousStep,
  skipTour,
  sx,
}: TourStepCardProps) => {
  const { t } = useTranslation('announcements');
  const isLastStep = position === total;

  return (
    <Paper role="dialog" aria-label={title} sx={sx}>
      <Column spacing={1.5}>
        <Column spacing={0.5}>
          <Typography variant="caption" color="text.secondary">
            {t('tour.progress', { current: position, total })}
          </Typography>
          <Typography variant="subtitle1" fontWeight={700} sx={getStepTextStyle()}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={getStepTextStyle()}>
            {body}
          </Typography>
        </Column>
        <Row
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          flexWrap="wrap"
          useFlexGap
        >
          {isLastStep ? (
            <span />
          ) : (
            <Button size="small" color="inherit" onClick={skipTour}>
              {t('tour.skip')}
            </Button>
          )}
          <Row spacing={1} alignItems="center">
            {position > 1 && (
              <Button size="small" onClick={goToPreviousStep}>
                {t('tour.back')}
              </Button>
            )}
            <Button size="small" variant="contained" onClick={goToNextStep}>
              {isLastStep ? t('tour.done') : t('tour.next')}
            </Button>
          </Row>
        </Row>
      </Column>
    </Paper>
  );
};

export default TourStepCard;
