import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import LyraMark from '@/components/features/premium/LyraMark';
import {
  getCardAreaStyle,
  getCardContentStyle,
  getCardEdgeStyle,
  getCardFaceStyle,
  getCardStyle,
  getCardValueStyle,
  getLockLabelStyle,
  getLockStyle,
  getPremiumWordStyle,
  getSheenStyle,
  getVipChipStyle,
  getWordmarkStyle,
} from '@/components/features/premium/styles';
import Row from '@/components/shared/layout/containers/Row';
import { useCardTilt } from '@/hooks/premium/useCardTilt';

interface PremiumGiftCardProps {
  isUnlocked: boolean;
  isStill: boolean;
}

const PremiumGiftCard = ({ isUnlocked, isStill }: PremiumGiftCardProps) => {
  const { t } = useTranslation('user');
  const theme = useTheme();
  const cardRef = useCardTilt(isStill);

  return (
    <Box sx={getCardAreaStyle(isStill)}>
      <Box ref={cardRef} sx={getCardStyle(isStill)}>
        <Box sx={getCardEdgeStyle(theme, isUnlocked, isStill)} />
        <Box sx={getCardFaceStyle(theme, isUnlocked, isStill)}>
          <Box sx={getSheenStyle(theme, isUnlocked, isStill)} />
        </Box>
        <Box sx={getCardContentStyle(isUnlocked, isStill)}>
          <Row dir="ltr" justifyContent="space-between" alignItems="center">
            <Row spacing={1.25} alignItems="center" useFlexGap>
              <LyraMark />
              <Typography sx={getWordmarkStyle(theme)}>LYRA</Typography>
            </Row>
            <Typography sx={getVipChipStyle(theme)}>VIP</Typography>
          </Row>
          <Typography dir="ltr" sx={getPremiumWordStyle(theme, isStill)}>
            Premium
          </Typography>
          <Row justifyContent="space-between" alignItems="flex-end">
            <Typography component="div" sx={getCardValueStyle(theme)}>
              {t('premium.gift.includes')}
              <strong>{t('premium.gift.includesValue')}</strong>
            </Typography>
            <Typography component="div" sx={[getCardValueStyle(theme), { textAlign: 'end' }]}>
              {t('premium.gift.status')}
              <strong>
                {t(isUnlocked ? 'premium.gift.statusActive' : 'premium.gift.statusLocked')}
              </strong>
            </Typography>
          </Row>
        </Box>
        <Box aria-hidden sx={getLockStyle(isUnlocked)}>
          <Typography sx={getLockLabelStyle(theme)}>{t('premium.gift.waiting')}</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default PremiumGiftCard;
