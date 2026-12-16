import { SINGLE_CARD_KEY } from '@/pages/Import/types/importWizard';

export const hasMultipleCards = (cards: string[]) => cards.length >= 2;

export const getCardKeysForForm = (cards: string[]): string[] =>
  hasMultipleCards(cards) ? cards : [SINGLE_CARD_KEY];
