import { PageLayout } from '@oreydelman/myui/layout';
import { usePrimaryAction } from '@oreydelman/myui/shell';
import dayjs, { Dayjs } from 'dayjs';
import { useState } from 'react';

import { useOpen } from '@/hooks/common/useOpen';
import BudgetDialogManager from '@/pages/Budgets/BudgetDialogManager';
import BudgetHeader from '@/pages/Budgets/BudgetHeader';
import BudgetsPageContent from '@/pages/Budgets/BudgetsPageContent';
import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';

const Budgets = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs().startOf('month'));
  const [selectedCategory, setSelectedCategory] = useState<CategoryDto | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<BudgetDto | null>(null);
  const [newBudgetCategoryId, setNewBudgetCategoryId] = useState<string>();
  const [isCreateDialogOpen, openCreate, closeCreateDialog] = useOpen();
  const [isEditDialogOpen, openEditDialog, closeEditDialogOpen] = useOpen();

  const currentYear = selectedDate.year();
  const currentMonth = selectedDate.month();

  const openCreateDialog = (categoryId?: string) => {
    setNewBudgetCategoryId(categoryId);
    openCreate();
  };

  const selectBudget = (category: CategoryDto, budget: BudgetDto) => {
    setSelectedCategory(category);
    setSelectedBudget(budget);
    openEditDialog();
  };

  const closeEditDialog = () => {
    closeEditDialogOpen();
    setSelectedCategory(null);
    setSelectedBudget(null);
  };

  usePrimaryAction(() => openCreateDialog());

  return (
    <PageLayout>
      <BudgetHeader
        date={selectedDate}
        onDateChange={setSelectedDate}
        onCreateBudget={() => openCreateDialog()}
      />
      <BudgetsPageContent
        year={currentYear}
        month={currentMonth}
        onSetBudget={selectBudget}
        onCreateBudget={openCreateDialog}
      />
      <BudgetDialogManager
        selectedCategory={selectedCategory}
        selectedBudget={selectedBudget}
        newBudgetCategoryId={newBudgetCategoryId}
        isCreateOpen={isCreateDialogOpen}
        isEditOpen={isEditDialogOpen}
        year={currentYear}
        month={currentMonth}
        closeCreateDialog={closeCreateDialog}
        closeEditDialog={closeEditDialog}
      />
    </PageLayout>
  );
};

export default Budgets;
