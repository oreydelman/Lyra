import type { ReadyWrap } from '@lyra/shared';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Column, Row, ScrollableColumn } from '@oreydelman/myui/layout';
import { motion, useReducedMotion } from 'framer-motion';
import { KeyboardEvent, MouseEvent, ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getPeriodTitle } from '@/components/features/yearWrap/format';
import NoteBackdrop from '@/components/features/yearWrap/player/NoteBackdrop';
import WrapProgress from '@/components/features/yearWrap/player/WrapProgress';
import WrapStepContent from '@/components/features/yearWrap/player/WrapStepContent';
import {
  buildSteps,
  getStepCoverage,
  getStepInk,
  GuessableScreen,
  WrapGuesses,
} from '@/components/features/yearWrap/steps';
import {
  getChromeStyle,
  getContentStyle,
  getNavigationStyle,
  getRoundButtonStyle,
  getStageStyle,
} from '@/components/features/yearWrap/styles';

interface WrapStageProps {
  wrap: ReadyWrap;
  close: () => void;
  isExample?: boolean;
  currency?: string;
  summaryFooter?: ReactNode;
}

const CONTROLS = 'button, a, input, label';
const BACK_ZONE = 1 / 3;

const WrapStage = ({ wrap, close, isExample, currency, summaryFooter }: WrapStageProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const isRtl = useTheme().direction === 'rtl';
  const isStill = useReducedMotion();
  const steps = useMemo(() => buildSteps(wrap), [wrap]);
  const [stepIndex, setStepIndex] = useState(0);
  const [guesses, setGuesses] = useState<WrapGuesses>({});

  const step = steps[stepIndex];
  const ink = getStepInk(step);
  const isLast = stepIndex === steps.length - 1;
  const [BackIcon, ForwardIcon] = isRtl
    ? [ChevronRightIcon, ChevronLeftIcon]
    : [ChevronLeftIcon, ChevronRightIcon];

  const goBack = () => setStepIndex(index => Math.max(0, index - 1));
  const goForward = () => setStepIndex(index => Math.min(steps.length - 1, index + 1));

  const replay = () => {
    setGuesses({});
    setStepIndex(0);
  };

  const guess = (kind: GuessableScreen['kind'], answer: string) => {
    setGuesses(current => ({ ...current, [kind]: answer }));
    goForward();
  };

  const turnPageByTap = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest(CONTROLS)) {
      return;
    }

    const { left, width } = event.currentTarget.getBoundingClientRect();
    const fromLeft = (event.clientX - left) / width;
    const fromStart = isRtl ? 1 - fromLeft : fromLeft;

    if (fromStart < BACK_ZONE) {
      goBack();
    } else if (step.kind !== 'question') {
      // A stray tap would otherwise give the answer away.
      goForward();
    }
  };

  const turnPageByArrow = (event: KeyboardEvent) => {
    if (event.key === (isRtl ? 'ArrowLeft' : 'ArrowRight')) {
      goForward();
    }

    if (event.key === (isRtl ? 'ArrowRight' : 'ArrowLeft')) {
      goBack();
    }
  };

  // On opening, and when an answer removes the button that had focus, the keyboard is left outside
  // the stage and the arrow keys would do nothing.
  const catchLostFocus = (content: HTMLDivElement | null) => {
    if (content && !content.closest('[role="dialog"]')?.contains(document.activeElement)) {
      content.focus({ preventScroll: true });
    }
  };

  return (
    <Column sx={getStageStyle(ink)} onClick={turnPageByTap} onKeyDown={turnPageByArrow}>
      <NoteBackdrop
        pattern={wrap.pattern}
        ink={ink}
        stepIndex={stepIndex}
        coverage={getStepCoverage(step)}
        isRtl={isRtl}
      />
      <Column spacing={1} sx={getChromeStyle()}>
        <WrapProgress stepIndex={stepIndex} stepCount={steps.length} ink={ink} />
        <Row alignItems="center" justifyContent="space-between" spacing={1}>
          <Typography variant="body2" fontWeight={700} noWrap>
            {isExample ? t('player.example') : getPeriodTitle(wrap.period, i18n.language)}
          </Typography>
          <IconButton
            onClick={close}
            aria-label={t('player.close')}
            edge="end"
            sx={{ color: 'inherit' }}
          >
            <CloseIcon />
          </IconButton>
        </Row>
      </Column>
      <ScrollableColumn sx={getContentStyle()} aria-live="polite">
        <motion.div
          key={stepIndex}
          ref={catchLostFocus}
          tabIndex={-1}
          initial={isStill ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{ marginTop: 'auto', outline: 'none' }}
        >
          <WrapStepContent
            step={step}
            wrap={wrap}
            ink={ink}
            guesses={guesses}
            currency={currency}
            summaryFooter={summaryFooter}
            goForward={goForward}
            replay={replay}
            guess={guess}
          />
        </motion.div>
      </ScrollableColumn>
      <Row justifyContent="space-between" sx={getNavigationStyle()}>
        <IconButton
          onClick={goBack}
          aria-label={t('player.previous')}
          sx={getRoundButtonStyle(ink)}
          style={{ visibility: stepIndex === 0 ? 'hidden' : 'visible' }}
        >
          <BackIcon />
        </IconButton>
        <IconButton
          onClick={goForward}
          aria-label={t('player.next')}
          sx={getRoundButtonStyle(ink)}
          style={{ visibility: isLast ? 'hidden' : 'visible' }}
        >
          <ForwardIcon />
        </IconButton>
      </Row>
    </Column>
  );
};

export default WrapStage;
