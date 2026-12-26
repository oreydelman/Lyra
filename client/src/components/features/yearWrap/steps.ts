import type { CountScreen, PlaceScreen, ReadyWrap, WrapScreen } from '@lyra/shared';

import { NOTE_INKS, NoteInk } from '@/components/features/yearWrap/inks';
import type { Coverage } from '@/components/features/yearWrap/styles';

export type GuessableScreen = CountScreen | PlaceScreen;

export type WrapGuesses = Partial<Record<GuessableScreen['kind'], string>>;

export type WrapStep =
  | { kind: 'intro' }
  | { kind: 'question'; screen: GuessableScreen }
  | { kind: 'answer'; screen: WrapScreen }
  | { kind: 'summary' };

const SCREEN_INKS: Record<WrapScreen['kind'], NoteInk> = {
  count: NOTE_INKS.green,
  place: NOTE_INKS.orange,
  weekday: NOTE_INKS.blue,
  bigDay: NOTE_INKS.rose,
  months: NOTE_INKS.violet,
  repeats: NOTE_INKS.green,
};

export const buildSteps = ({ screens }: ReadyWrap): WrapStep[] => [
  { kind: 'intro' },
  ...screens.flatMap((screen): WrapStep[] =>
    hasQuestion(screen)
      ? [
          { kind: 'question', screen },
          { kind: 'answer', screen },
        ]
      : [{ kind: 'answer', screen }]
  ),
  { kind: 'summary' },
];

export const getStepInk = (step: WrapStep): NoteInk =>
  step.kind === 'question' || step.kind === 'answer'
    ? SCREEN_INKS[step.screen.kind]
    : NOTE_INKS.violet;

/** How much of the note the words of a step need. */
export const getStepCoverage = (step: WrapStep): Coverage => {
  if (step.kind === 'summary') {
    return 'full';
  }

  const isTall =
    step.kind === 'question' ||
    (step.kind === 'answer' && ['weekday', 'months', 'repeats'].includes(step.screen.kind));

  return isTall ? 'high' : 'low';
};

const hasQuestion = (screen: WrapScreen): screen is GuessableScreen =>
  screen.kind === 'count' || (screen.kind === 'place' && screen.choices.length > 0);
