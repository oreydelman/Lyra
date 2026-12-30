import type { ReadyWrap } from '@lyra/shared';
import type { ReactNode } from 'react';

import BigDayContent from '@/components/features/yearWrap/screens/BigDayContent';
import CountContent from '@/components/features/yearWrap/screens/CountContent';
import IntroContent from '@/components/features/yearWrap/screens/IntroContent';
import MonthsContent from '@/components/features/yearWrap/screens/MonthsContent';
import PlaceContent from '@/components/features/yearWrap/screens/PlaceContent';
import QuestionContent from '@/components/features/yearWrap/screens/QuestionContent';
import RepeatsContent from '@/components/features/yearWrap/screens/RepeatsContent';
import SummaryContent from '@/components/features/yearWrap/screens/SummaryContent';
import WeekdayContent from '@/components/features/yearWrap/screens/WeekdayContent';
import type { GuessableScreen, WrapGuesses, WrapStep } from '@/components/features/yearWrap/steps';

interface WrapStepContentProps {
  step: WrapStep;
  wrap: ReadyWrap;
  guesses: WrapGuesses;
  currency?: string;
  summaryFooter?: ReactNode;
  goForward: () => void;
  replay: () => void;
  guess: (kind: GuessableScreen['kind'], answer: string) => void;
  reportPictureTaken: () => void;
}

const WrapStepContent = ({
  step,
  wrap,
  guesses,
  currency,
  summaryFooter,
  goForward,
  replay,
  guess,
  reportPictureTaken,
}: WrapStepContentProps) => {
  if (step.kind === 'intro') {
    return <IntroContent period={wrap.period} start={goForward} />;
  }

  if (step.kind === 'summary') {
    return (
      <SummaryContent
        wrap={wrap}
        replay={replay}
        footer={summaryFooter}
        reportPictureTaken={reportPictureTaken}
      />
    );
  }

  if (step.kind === 'question') {
    return (
      <QuestionContent screen={step.screen} choose={answer => guess(step.screen.kind, answer)} />
    );
  }

  const { screen } = step;

  switch (screen.kind) {
    case 'count':
      return <CountContent screen={screen} guess={guesses.count} />;
    case 'place':
      return <PlaceContent screen={screen} places={wrap.places} guess={guesses.place} />;
    case 'weekday':
      return <WeekdayContent screen={screen} />;
    case 'bigDay':
      return <BigDayContent screen={screen} />;
    case 'months':
      return <MonthsContent screen={screen} currency={currency} />;
    case 'repeats':
      return <RepeatsContent screen={screen} currency={currency} />;
  }
};

export default WrapStepContent;
