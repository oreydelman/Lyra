import type { ReadyWrap } from '@lyra/shared';
import type { ReactNode } from 'react';

import type { NoteInk } from '@/components/features/yearWrap/inks';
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
  ink: NoteInk;
  guesses: WrapGuesses;
  currency?: string;
  summaryFooter?: ReactNode;
  goForward: () => void;
  replay: () => void;
  guess: (kind: GuessableScreen['kind'], answer: string) => void;
}

const WrapStepContent = ({
  step,
  wrap,
  ink,
  guesses,
  currency,
  summaryFooter,
  goForward,
  replay,
  guess,
}: WrapStepContentProps) => {
  if (step.kind === 'intro') {
    return <IntroContent period={wrap.period} ink={ink} start={goForward} />;
  }

  if (step.kind === 'summary') {
    return <SummaryContent wrap={wrap} ink={ink} replay={replay} footer={summaryFooter} />;
  }

  if (step.kind === 'question') {
    return (
      <QuestionContent
        screen={step.screen}
        ink={ink}
        choose={answer => guess(step.screen.kind, answer)}
      />
    );
  }

  const { screen } = step;

  switch (screen.kind) {
    case 'count':
      return <CountContent screen={screen} ink={ink} guess={guesses.count} />;
    case 'place':
      return <PlaceContent screen={screen} places={wrap.places} ink={ink} guess={guesses.place} />;
    case 'weekday':
      return <WeekdayContent screen={screen} ink={ink} />;
    case 'bigDay':
      return <BigDayContent screen={screen} ink={ink} />;
    case 'months':
      return <MonthsContent screen={screen} ink={ink} currency={currency} />;
    case 'repeats':
      return <RepeatsContent screen={screen} ink={ink} currency={currency} />;
  }
};

export default WrapStepContent;
