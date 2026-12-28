import {
  AddSubCategoriesSchema,
  CreateCategorySchema,
  DeleteCategoryQuerySchema,
  ListMovableExpensesQuerySchema,
  MoveCategorySchema,
  MoveExpensesSchema,
  ReplaceCategorySchema,
  UpdateCategorySchema,
} from '@lyra/shared';
import express from 'express';

import {
  addSubCategories,
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  getCategoryImpact,
  getMovableExpenses,
  moveCategory,
  moveCategoryExpenses,
  replaceCategory,
  updateCategory,
} from '../controllers/categoryController';
import { validateBody, validateQuery } from '../middlewares/validate';

const router = express.Router();

router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.get('/:id/impact', getCategoryImpact);
router.get('/:id/expenses', validateQuery(ListMovableExpensesQuerySchema), getMovableExpenses);
router.post('/', validateBody(CreateCategorySchema), createCategory);
router.post('/:id/subs', validateBody(AddSubCategoriesSchema), addSubCategories);
router.post('/:id/expenses/move', validateBody(MoveExpensesSchema), moveCategoryExpenses);
router.post('/:id/replace', validateBody(ReplaceCategorySchema), replaceCategory);
router.put('/:id', validateBody(UpdateCategorySchema), updateCategory);
router.put('/:id/parent', validateBody(MoveCategorySchema), moveCategory);
router.delete('/:id', validateQuery(DeleteCategoryQuerySchema), deleteCategory);

export default router;
