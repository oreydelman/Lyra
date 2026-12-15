export const UNKNOWN_CARD_KEY = '__unknown__';
export const SINGLE_CARD_KEY = '__single__';

export type FileFormat = 'credit-card' | 'bank-statement';

export interface ParsedRow {
  date: string;
  name: string;
  amount: number;
  card: string | null;
}

export interface ImportPreview {
  rowCount: number;
  dateRange: { from: string; to: string } | null;
  rows: ParsedRow[];
  sample: ParsedRow[];
  warnings: string[];
  cards: string[];
  cardCounts: Record<string, number>;
  format: FileFormat;
}

export interface WizardRow extends Omit<ParsedRow, 'card'> {
  selected: boolean;
  categoryId: string | null;
  card: string;
}

export interface WizardSettings {
  accountId: string;
  cardAssignments: Record<string, string>;
  dateFilter: { from: string; to: string } | null;
}

export interface BulkAssignState {
  name: string;
  indices: number[];
  categoryId: string;
}

export interface BulkRenameState {
  oldName: string;
  newName: string;
  indices: number[];
}

export interface CategorizeViewProps {
  rows: WizardRow[];
  hasRefunds: boolean;
  activeTab: 'expense' | 'income';
  onTabChange: (tab: 'expense' | 'income') => void;
  onAssign: (categoryId: string, indices: number[]) => void;
  onRenameRow: (index: number, name: string) => void;
  onDeleteRows: (indices: number[]) => void;
  bulkAssign: BulkAssignState | null;
  onConfirmBulkAssign: () => void;
  onDismissBulkAssign: () => void;
  bulkRename: BulkRenameState | null;
  onConfirmBulkRename: () => void;
  onDismissBulkRename: () => void;
}
