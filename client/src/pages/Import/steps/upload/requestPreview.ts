import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import {
  ImportPreview,
  SINGLE_CARD_KEY,
  UNKNOWN_CARD_KEY,
  WizardRow,
} from '@/pages/Import/types/importWizard';

type PreviewOutcome = { preview: ImportPreview } | { error: unknown };

export const requestPreview = async (file: File): Promise<PreviewOutcome> => {
  const body = new FormData();
  body.append('file', file);

  try {
    const { data } = await api.post<{ success: boolean; data: ImportPreview }>(
      API_ROUTES.IMPORT_PREVIEW,
      body
    );

    return { preview: data.data };
  } catch (error: unknown) {
    return { error };
  }
};

export const toWizardRows = ({ rows, cards }: ImportPreview): WizardRow[] =>
  rows.map(row => ({
    date: row.date,
    name: row.name,
    amount: row.amount,
    card: cards.length > 0 ? row.card ?? UNKNOWN_CARD_KEY : SINGLE_CARD_KEY,
    selected: false,
    categoryId: null,
  }));
