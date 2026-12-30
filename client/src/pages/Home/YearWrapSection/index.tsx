import { getWrapSeason } from '@lyra/shared';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Button, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import SamplePicture from '@/components/features/yearWrap/sample/SamplePicture';
import IconText from '@/components/shared/ui/IconText';
import { ROUTES } from '@/constants/Routes';
import { getSectionLayoutStyle, getSectionTitleStyle } from '@/pages/Home/YearWrapSection/styles';
import { getIsraelToday } from '@/utils/israelToday';

const YearWrapSection = () => {
  const { t } = useTranslation('yearWrap');
  const { year, isOpen } = getWrapSeason(getIsraelToday());

  return (
    <Column
      component="section"
      id="year-wrap"
      alignItems="center"
      sx={{ px: { xs: 2, md: 4 }, py: { xs: 8, md: 12 }, scrollMarginTop: '80px' }}
    >
      <Row sx={getSectionLayoutStyle()}>
        <Column spacing={3} alignItems="flex-start" sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h2" sx={getSectionTitleStyle()}>
            {isOpen ? t('home.title', { year }) : t('home.titleOffSeason')}
          </Typography>
          <Typography color="text.secondary" lineHeight={1.8}>
            {t('home.body')}
          </Typography>
          <Button variant="contained" size="large" component="a" href={ROUTES.YEAR_WRAP_URL}>
            {t('home.cta')}
          </Button>
          <IconText
            icon={<LockOutlinedIcon fontSize="small" />}
            variant="body2"
            color="text.secondary"
          >
            {t('home.privacy')}
          </IconText>
        </Column>
        <SamplePicture />
      </Row>
    </Column>
  );
};

export default YearWrapSection;
