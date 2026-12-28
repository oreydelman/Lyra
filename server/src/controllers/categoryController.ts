import {
  AddSubCategoriesDTO,
  CreateCategoryDTO,
  DeleteCategoryQuery,
  ListMovableExpensesQuery,
  MoveCategoryDTO,
  MoveExpensesDTO,
  ReplaceCategoryDTO,
  UpdateCategoryDTO,
} from '@lyra/shared';
import { Request, Response } from 'express';

import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import * as categoryService from '../services/categoryService';
import * as categoryTreeService from '../services/categoryTreeService';
import * as moveExpensesService from '../services/transactions/moveExpensesService';

export const getCategories = asyncHandler(async (req: Request, res: Response) => {
  const categories = await categoryService.findAll(req.workspaceId, req.userId);

  return ApiResponse.ok(res, categories);
});

export const getCategoryById = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoryService.getCategoryById(req.params.id as string, req.workspaceId);

  return ApiResponse.ok(res, category);
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoryService.create(
    req.validatedBody as CreateCategoryDTO,
    req.userId,
    req.workspaceId
  );

  return ApiResponse.created(res, category);
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const updated = await categoryService.update(
    req.params.id as string,
    req.validatedBody as UpdateCategoryDTO,
    req.workspaceId
  );

  return ApiResponse.ok(res, updated);
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  await categoryService.deleteCategory(
    req.params.id as string,
    req.workspaceId,
    req.validatedQuery as DeleteCategoryQuery
  );

  return ApiResponse.deleted(res, 'Category deleted successfully');
});

export const replaceCategory = asyncHandler(async (req: Request, res: Response) => {
  const replacement = await categoryService.replace(
    req.params.id as string,
    req.validatedBody as ReplaceCategoryDTO,
    req.userId,
    req.workspaceId
  );

  return ApiResponse.created(res, replacement);
});

export const getCategoryImpact = asyncHandler(async (req: Request, res: Response) => {
  const impact = await categoryTreeService.getImpact(req.params.id as string, req.workspaceId);

  return ApiResponse.ok(res, impact);
});

export const addSubCategories = asyncHandler(async (req: Request, res: Response) => {
  const subs = await categoryTreeService.addSubs(
    req.params.id as string,
    req.validatedBody as AddSubCategoriesDTO,
    req.userId,
    req.workspaceId
  );

  return ApiResponse.created(res, subs);
});

export const moveCategory = asyncHandler(async (req: Request, res: Response) => {
  const moved = await categoryTreeService.move(
    req.params.id as string,
    req.validatedBody as MoveCategoryDTO,
    req.workspaceId
  );

  return ApiResponse.ok(res, moved);
});

export const getMovableExpenses = asyncHandler(async (req: Request, res: Response) => {
  const { skip } = req.validatedQuery as ListMovableExpensesQuery;
  const page = await moveExpensesService.listMovableExpenses(
    req.params.id as string,
    req.workspaceId,
    skip
  );

  return ApiResponse.ok(res, page);
});

export const moveCategoryExpenses = asyncHandler(async (req: Request, res: Response) => {
  const result = await moveExpensesService.moveExpenses(
    req.params.id as string,
    req.validatedBody as MoveExpensesDTO,
    req.userId,
    req.workspaceId
  );

  return ApiResponse.ok(res, result);
});
