import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { bodyTextSx, getProseStyle, headingSx } from '@/pages/PublicCalculators/styles';

const HowToGetFile = () => {
  const { t } = useTranslation('yearWrap');
  const steps = t('page.how', { returnObjects: true }) as string[];

  return (
    <Column component="section" spacing={1.5} sx={getProseStyle()}>
      <Typography component="h2" variant="h5" sx={headingSx}>
        {t('page.howTitle')}
      </Typography>
      <Column component="ol" spacing={1} sx={{ margin: 0, paddingInlineStart: 3 }}>
        {steps.map(step => (
          <Typography key={step} component="li" sx={bodyTextSx}>
            {step}
          </Typography>
        ))}
      </Column>
    </Column>
  );
};

export default HowToGetFile;
