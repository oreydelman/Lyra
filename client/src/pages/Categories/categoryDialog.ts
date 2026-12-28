import { CategoryBudgetMonth } from '@lyra/shared';

import { CategoryDto, CreatableCategoryType } from '@/types/Category';

export type CategoryDialog =
  | { kind: 'create'; type: CreatableCategoryType }
  | { kind: 'edit'; category: CategoryDto }
  | { kind: 'addSubs'; category: CategoryDto }
  | { kind: 'deleteRegular'; category: CategoryDto }
  | { kind: 'deleteSub'; category: CategoryDto }
  | { kind: 'deleteUmbrella'; category: CategoryDto }
  | {
      kind: 'moveUnder';
      category: CategoryDto;
      umbrella: CategoryDto;
      // From this month on: what the umbrella hands over, and what the category already has.
      incomingBudgets: CategoryBudgetMonth[];
      ownBudgets: CategoryBudgetMonth[];
    };

export type OpenCategoryDialog = (dialog: CategoryDialog) => void;
