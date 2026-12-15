import { SINGLE_CARD_KEY } from '@/pages/Import/types/importWizard';

export const isMultiCard = (cards: string[]) => cards.length >= 2;

export const getCardKeysForForm = (cards: string[]): string[] =>
  isMultiCard(cards) ? cards : [SINGLE_CARD_KEY];
