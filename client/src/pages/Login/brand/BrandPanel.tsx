import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import BrandMark3D from './BrandMark3D';
import { getBrandPanelStyle } from './styles';
import { useMarkTilt } from './useMarkTilt';

const BrandPanel = () => {
  const { t } = useTranslation('login');
  const { rotateX, rotateY, followPointer, releasePointer } = useMarkTilt();

  return (
    <Box
      component="aside"
      sx={getBrandPanelStyle}
      onPointerMove={followPointer}
      onPointerLeave={releasePointer}
    >
      <BrandMark3D rotateX={rotateX} rotateY={rotateY} />
      <Typography variant="h4" component="p" fontWeight={700}>
        {t('brand.tagline')}
      </Typography>
      <Typography variant="body2" sx={{ opacity: 0.7 }}>
        {t('noBankNote')}
      </Typography>
    </Box>
  );
};

export default BrandPanel;
