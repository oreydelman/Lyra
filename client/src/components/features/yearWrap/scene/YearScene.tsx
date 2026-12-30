import type { ReadyWrap } from '@lyra/shared';
import { Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { YearScene as Scene } from '@/components/features/yearWrap/scene/createYearScene';
import type { SceneName } from '@/components/features/yearWrap/scene/layouts';
import { buildSceneData } from '@/components/features/yearWrap/scene/sceneData';
import StripChip from '@/components/features/yearWrap/scene/StripChip';
import {
  getCanvasStyle,
  getChipStyle,
  getLabelsStyle,
  getStemStyle,
} from '@/components/features/yearWrap/scene/styles';
import type { WrapSound } from '@/components/features/yearWrap/sound/createWrapSound';

interface YearSceneProps {
  wrap: ReadyWrap;
  view: SceneName;
  sound: WrapSound;
  currency?: string;
  /** Inside a page the picture fades out before its edge instead of being cut. */
  isInPage?: boolean;
  /** Gets the scene once it is ready, and null when it is gone. Without 3D it is never called. */
  setScene: (scene: Scene | null) => void;
}

// Lyra-only: MyUI has no 3D. Hidden from screen readers because the words beside it say it all.
const YearScene = ({ wrap, view, sound, currency, isInPage = false, setScene }: YearSceneProps) => {
  const { i18n } = useTranslation('yearWrap');
  const { direction, palette } = useTheme();
  const isStill = useReducedMotion() ?? false;
  const isRtl = direction === 'rtl';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const [ownScene, setOwnScene] = useState<Scene | null>(null);
  const [strip, setStrip] = useState<number | null>(null);
  const [lastStrip, setLastStrip] = useState(0);
  const data = useMemo(
    () => buildSceneData(wrap, i18n.language, isRtl),
    [wrap, i18n.language, isRtl]
  );
  const isOnDark = palette.mode === 'dark';

  useEffect(() => {
    let isCurrent = true;
    let made: Scene | null = null;

    // three.js is large, so only people who reach a wrap download it. Without it the words still work.
    import('@/components/features/yearWrap/scene/createYearScene')
      .then(({ createYearScene }) => {
        if (!isCurrent || !canvasRef.current) {
          return;
        }

        made = createYearScene({
          canvas: canvasRef.current,
          data,
          isStill,
          isOnDark,
          sound,
          labelBox: labelsRef.current ?? undefined,
          chip: chipRef.current ?? undefined,
          showStrip: next => {
            setStrip(next);
            setLastStrip(current => next ?? current);
          },
        });
        setOwnScene(made);
        setScene(made);
      })
      .catch(() => undefined);

    return () => {
      isCurrent = false;
      made?.dispose();
      setOwnScene(null);
      setScene(null);
    };
  }, [data, isStill, isOnDark, sound, setScene]);

  useEffect(() => {
    ownScene?.show(view);
  }, [ownScene, view]);

  const place = wrap.screens.find(screen => screen.kind === 'place');

  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0 }}>
      <Box
        component="canvas"
        // A canvas keeps its first 3D context for good, so a new scene needs a new canvas.
        key={`${i18n.language}-${palette.mode}-${isStill}`}
        ref={canvasRef}
        sx={getCanvasStyle(isInPage, isRtl)}
      />
      <Box ref={labelsRef} sx={getLabelsStyle()} />
      {/* The scene moves the chip by script, which counts from the left in both directions. */}
      <Box ref={chipRef} style={{ left: 0 }} sx={getChipStyle(strip !== null)}>
        <StripChip
          data={data}
          strip={Math.min(lastStrip, data.dayOfStrip.length - 1)}
          view={view}
          placeName={place?.kind === 'place' ? place.name : undefined}
          currency={currency}
        />
        <Box style={{ left: 'calc(50% + var(--stem-at, 0px))' }} sx={getStemStyle()} />
      </Box>
    </Box>
  );
};

export default YearScene;
