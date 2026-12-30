import type { ReadyWrap } from '@lyra/shared';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Column, Row } from '@oreydelman/myui/layout';
import { useReducedMotion } from 'framer-motion';
import { CSSProperties, KeyboardEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getPeriodTitle } from '@/components/features/yearWrap/format';
import StepPane from '@/components/features/yearWrap/player/StepPane';
import { ReportWrapStep, useReportOnce } from '@/components/features/yearWrap/player/useReportOnce';
import { useStepGestures } from '@/components/features/yearWrap/player/useStepGestures';
import { useStepScene } from '@/components/features/yearWrap/player/useStepScene';
import WrapProgress from '@/components/features/yearWrap/player/WrapProgress';
import WrapStepContent from '@/components/features/yearWrap/player/WrapStepContent';
import type { YearScene as Scene } from '@/components/features/yearWrap/scene/createYearScene';
import YearScene from '@/components/features/yearWrap/scene/YearScene';
import { getPictureArt } from '@/components/features/yearWrap/share/getPictureArt';
import SoundButton from '@/components/features/yearWrap/sound/SoundButton';
import { useWrapSound } from '@/components/features/yearWrap/sound/useWrapSound';
import { buildSteps, GuessableScreen, WrapGuesses } from '@/components/features/yearWrap/steps';
import {
  BESIDE_QUERY,
  getArrowButtonStyle,
  getChromeStyle,
  getNavigationStyle,
  getPanesStyle,
  getStageStyle,
} from '@/components/features/yearWrap/styles';

interface WrapStageProps {
  wrap: ReadyWrap;
  close: () => void;
  isExample?: boolean;
  currency?: string;
  summaryFooter?: ReactNode;
  reportStep?: ReportWrapStep;
}

interface Leaving {
  index: number;
  isGoingBack: boolean;
}

const LEAVING_MS = 600;
const PICTURE_READY_AFTER_MS = 3000;
const BARS_HEIGHT = { top: 84, bottom: 92 };
const FAR_DRAG = 260;

const WrapStage = ({
  wrap,
  close,
  isExample,
  currency,
  summaryFooter,
  reportStep,
}: WrapStageProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const isRtl = useTheme().direction === 'rtl';
  const isStill = useReducedMotion() ?? false;
  const isBeside = useMediaQuery(BESIDE_QUERY);
  const steps = useMemo(() => buildSteps(wrap), [wrap]);
  const [stepIndex, setStepIndex] = useState(0);
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const [guesses, setGuesses] = useState<WrapGuesses>({});
  const [scene, setScene] = useState<Scene | null>(null);
  const [wordsHeight, setWordsHeight] = useState(0);
  const { sound, isOn: isSoundOn, toggle: toggleSound } = useWrapSound(true);

  const reportOnce = useReportOnce(reportStep);

  const step = steps[stepIndex];
  const view = useStepScene(step, scene, wrap);
  const isLast = stepIndex === steps.length - 1;
  const [BackIcon, ForwardIcon] = isRtl
    ? [ChevronRightIcon, ChevronLeftIcon]
    : [ChevronLeftIcon, ChevronRightIcon];

  useEffect(() => {
    scene?.setRoom({
      top: BARS_HEIGHT.top,
      bottom: BARS_HEIGHT.bottom + wordsHeight,
      isBeside,
    });
  }, [scene, wordsHeight, isBeside]);

  useEffect(() => {
    const timer = setTimeout(() => setLeaving(null), LEAVING_MS);

    return () => clearTimeout(timer);
  }, [leaving]);

  // Drawn while the screen before the last one rests, so that it does not interrupt the finale.
  useEffect(() => {
    if (stepIndex !== steps.length - 2) {
      return;
    }

    const timer = setTimeout(
      () => getPictureArt(wrap, i18n.language, isRtl),
      PICTURE_READY_AFTER_MS
    );

    return () => clearTimeout(timer);
  }, [stepIndex, steps.length, wrap, i18n.language, isRtl]);

  const goTo = (index: number) => {
    if (index === stepIndex || !steps[index]) {
      return;
    }

    setLeaving(isStill ? null : { index: stepIndex, isGoingBack: index < stepIndex });
    setStepIndex(index);

    if (index === steps.length - 1) {
      reportOnce('finished');
    }
  };

  const goBack = () => goTo(stepIndex - 1);
  const goForward = () => goTo(stepIndex + 1);

  const replay = () => {
    setGuesses({});
    goTo(0);
  };

  const guess = (kind: GuessableScreen['kind'], answer: string) => {
    setGuesses(current => ({ ...current, [kind]: answer }));
    goForward();
  };

  const { dragged, gestures } = useStepGestures({
    scene,
    sound,
    isRtl,
    goBack,
    goForward,
    // A stray tap would otherwise give the answer away.
    goForwardByTap: step.kind === 'question' ? null : goForward,
  });

  const turnPageByArrow = (event: KeyboardEvent) => {
    if (event.key === (isRtl ? 'ArrowLeft' : 'ArrowRight')) {
      goForward();
    }

    if (event.key === (isRtl ? 'ArrowRight' : 'ArrowLeft')) {
      goBack();
    }
  };

  const shownSteps = [...(leaving ? [leaving.index] : []), stepIndex];

  return (
    <Column sx={getStageStyle()} onKeyDown={turnPageByArrow} {...gestures}>
      <YearScene wrap={wrap} view={view} sound={sound} currency={currency} setScene={setScene} />
      <Column spacing={0.5} sx={getChromeStyle()}>
        <WrapProgress stepIndex={stepIndex} stepCount={steps.length} />
        <Row alignItems="center">
          <Typography variant="body2" noWrap sx={{ marginInlineEnd: 'auto' }}>
            {isExample ? t('player.example') : getPeriodTitle(wrap.period, i18n.language)}
          </Typography>
          <SoundButton isOn={isSoundOn} toggle={toggleSound} />
          <IconButton
            onClick={close}
            aria-label={t('player.close')}
            edge="end"
            sx={{ width: 44, height: 44, color: 'inherit' }}
          >
            <CloseIcon />
          </IconButton>
        </Row>
      </Column>
      <Column
        aria-live="polite"
        sx={getPanesStyle()}
        data-dragged={dragged !== 0}
        style={
          {
            '--drag': `${dragged}px`,
            '--drag-far': Math.min(0.7, Math.abs(dragged) / FAR_DRAG),
          } as CSSProperties
        }
      >
        {shownSteps.map(index => (
          <StepPane
            key={index}
            isLeaving={index !== stepIndex}
            isGoingBack={leaving?.isGoingBack ?? false}
            setWordsHeight={setWordsHeight}
          >
            <WrapStepContent
              step={steps[index]}
              wrap={wrap}
              guesses={guesses}
              currency={currency}
              summaryFooter={summaryFooter}
              goForward={goForward}
              replay={replay}
              guess={guess}
              reportPictureTaken={() => reportOnce('picture_taken')}
            />
          </StepPane>
        ))}
      </Column>
      <Row justifyContent="space-between" sx={getNavigationStyle()}>
        <IconButton
          onClick={goBack}
          aria-label={t('player.previous')}
          sx={getArrowButtonStyle()}
          style={{ visibility: stepIndex === 0 ? 'hidden' : 'visible' }}
        >
          <BackIcon />
        </IconButton>
        <IconButton
          onClick={goForward}
          aria-label={t('player.next')}
          sx={getArrowButtonStyle()}
          style={{ visibility: isLast ? 'hidden' : 'visible' }}
        >
          <ForwardIcon />
        </IconButton>
      </Row>
    </Column>
  );
};

export default WrapStage;
