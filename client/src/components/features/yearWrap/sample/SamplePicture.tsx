import { Box } from '@mui/material';
import { useInView } from 'framer-motion';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useSampleWrap } from '@/components/features/yearWrap/sample/useSampleWrap';
import {
  buildShareLines,
  LINES_SHOWN_AT_FIRST,
} from '@/components/features/yearWrap/share/buildShareLines';
import { paintSharePicture } from '@/components/features/yearWrap/share/createShareImage';
import { toSharePicture } from '@/components/features/yearWrap/share/toSharePicture';
import { getSamplePictureStyle } from '@/components/features/yearWrap/styles';

// Lyra-only. Drawn by the same code as a real picture, so it is always this year's and never drifts
// from what people get.
const SamplePicture = () => {
  const { t, i18n } = useTranslation('yearWrap');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isNear = useInView(canvasRef, { once: true, margin: '300px 0px' });
  const wrap = useSampleWrap();
  const picture = useMemo(() => {
    const lines = buildShareLines(wrap, t, i18n.language).filter(({ kind }) =>
      LINES_SHOWN_AT_FIRST.includes(kind)
    );

    return toSharePicture(wrap, lines, t, i18n.language);
  }, [wrap, t, i18n.language]);

  useEffect(() => {
    if (isNear && canvasRef.current) {
      // Without it the page keeps an empty dark card there, which needs no message.
      paintSharePicture(canvasRef.current, picture).catch(() => undefined);
    }
  }, [picture, isNear]);

  return (
    <Box
      component="canvas"
      ref={canvasRef}
      role="img"
      aria-label={t('page.previewAlt')}
      sx={getSamplePictureStyle()}
    />
  );
};

export default SamplePicture;
