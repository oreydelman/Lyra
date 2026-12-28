export type McpUndoSkipReason = 'changedAgain' | 'deleted' | 'rebuilt' | 'oldCategoryDeleted';

export interface McpCategoryChange {
  name: string;
  date: string | null;
  isFuturePayments: boolean;
  from: string | null;
  to: string;
  skipReason: McpUndoSkipReason | null;
}

export interface McpCategoryBatch {
  id: string;
  appName: string;
  userName: string;
  savedAt: string;
  undoneAt: string | null;
  changes: McpCategoryChange[];
}

export interface McpCategoryBatchPage {
  batches: McpCategoryBatch[];
  hasMore: boolean;
}
