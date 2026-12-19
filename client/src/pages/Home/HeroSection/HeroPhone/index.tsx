import { Box, useTheme } from '@mui/material';
import { useIsSmallScreen, useTilt } from '@oreydelman/myui/hooks';
import { Row } from '@oreydelman/myui/layout';
import { type RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import DemoCaption from '@/pages/Home/HeroSection/HeroPhone/DemoCaption';
import FlyingNotifications from '@/pages/Home/HeroSection/HeroPhone/FlyingNotifications';
import PhoneBody from '@/pages/Home/HeroSection/HeroPhone/PhoneBody';
import PhoneScreen from '@/pages/Home/HeroSection/HeroPhone/PhoneScreen';
import {
  getAnchorStyle,
  getFillLayerStyle,
  getGlowStyle,
  getRedGlowStyle,
  getRigStyle,
  getStageRowStyle,
  getStageStyle,
  getTiltStyle,
  getVisualStyle,
} from '@/pages/Home/HeroSection/HeroPhone/styles';
import useHeroPlayback from '@/pages/Home/HeroSection/HeroPhone/useHeroPlayback';

interface HeroPhoneProps {
  sectionRef: RefObject<HTMLElement | null>;
}

const PRESERVE_3D = { position: 'absolute', inset: 0, transformStyle: 'preserve-3d' } as const;

// Layers, outside in: perspective anchor → scale rig → hover tilt → resting tilt →
// landing bump. The flying cards share the bump layer so they live in the phone's 3D space.
const HeroPhone = ({ sectionRef }: HeroPhoneProps) => {
  const theme = useTheme();
  const { i18n } = useTranslation('home');
  const isRtl = i18n.dir() === 'rtl';
  const { binders, landedCount, isAnimated, isFinished, replay } = useHeroPlayback({ sectionRef, isRtl });
  // Touch is left to the page so the hero still scrolls; phones get no tilt at all.
  const hoverTiltRef = useTilt({ hoverScope: 'element', isDraggable: false, isDisabled: useIsSmallScreen() });

  return (
    <Box sx={getVisualStyle}>
      <Box aria-hidden="true" sx={getGlowStyle(theme)} />
      <Box ref={binders.bindNode('sceneRedGlow')} aria-hidden="true" sx={getRedGlowStyle(theme)} />
      <Box sx={getStageStyle}>
        <Row sx={getStageRowStyle}>
          <Box sx={getAnchorStyle}>
            <Box sx={getRigStyle}>
              <Box ref={hoverTiltRef} sx={PRESERVE_3D}>
                <Box sx={getTiltStyle(isRtl)}>
                  <Box ref={binders.bindNode('bumpLayer')} sx={getFillLayerStyle}>
                    <PhoneBody>
                      <PhoneScreen bindNode={binders.bindNode} landedCount={landedCount} isFinished={isFinished} />
                    </PhoneBody>
                    <FlyingNotifications binders={binders} isRtl={isRtl} />
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Row>
      </Box>
      <DemoCaption canReplay={isAnimated} replay={replay} />
    </Box>
  );
};

export default HeroPhone;
