import type { CountScreen, PlaceScreen, ReadyWrap, WrapScreen } from '@lyra/shared';

import type { SceneName } from '@/components/features/yearWrap/scene/layouts';

export type GuessableScreen = CountScreen | PlaceScreen;

export type WrapGuesses = Partial<Record<GuessableScreen['kind'], string>>;

export type WrapStep =
  | { kind: 'intro' }
  | { kind: 'question'; screen: GuessableScreen }
  | { kind: 'answer'; screen: WrapScreen }
  | { kind: 'summary' };

const ANSWER_SCENES: Record<WrapScreen['kind'], SceneName> = {
  count: 'timeline',
  place: 'place',
  weekday: 'weekdays',
  bigDay: 'bigDay',
  months: 'months',
  repeats: 'repeats',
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

export const getStepScene = (step: WrapStep): SceneName => {
  if (step.kind === 'question') {
    return 'ribbon';
  }

  return step.kind === 'answer' ? ANSWER_SCENES[step.screen.kind] : 'title';
};

const hasQuestion = (screen: WrapScreen): screen is GuessableScreen =>
  screen.kind === 'count' || (screen.kind === 'place' && screen.choices.length > 0);
