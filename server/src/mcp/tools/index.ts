import { analyzeSpending } from './analyzeSpending';
import { getCashflow } from './getCashflow';
import { getGoals } from './getGoals';
import { getInvestments } from './getInvestments';
import { getOverview } from './getOverview';
import { listCategories } from './listCategories';
import { previewCategoryChanges } from './previewCategoryChanges';
import { readFile } from './readFile';
import { saveCategoryChanges } from './saveCategoryChanges';
import { searchTransactions } from './searchTransactions';
import { undoCategoryChanges } from './undoCategoryChanges';

export const MCP_TOOLS = [
  getOverview,
  searchTransactions,
  analyzeSpending,
  getCashflow,
  getGoals,
  getInvestments,
  readFile,
  listCategories,
  previewCategoryChanges,
  saveCategoryChanges,
  undoCategoryChanges,
] as const;
