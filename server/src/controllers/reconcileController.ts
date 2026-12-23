import { Request, Response } from 'express';

import { ApiError } from '../errors/ApiError';
import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  AddBalancingEntryDTO,
  ApplyReconcileDTO,
  CompareStatementsDTO,
} from '../schemas/reconcileSchemas';
import * as reconcileService from '../services/reconcile/reconcileService';

export const getReconcileStatus = asyncHandler(async (req: Request, res: Response) => {
  const status = await reconcileService.getStatus(req.workspaceId, req.params.accountId as string);

  return ApiResponse.ok(res, status);
});

export const verifyBalance = asyncHandler(async (req: Request, res: Response) => {
  const status = await reconcileService.markVerified(
    req.workspaceId,
    req.params.accountId as string
  );

  return ApiResponse.ok(res, status);
});

export const unverifyBalance = asyncHandler(async (req: Request, res: Response) => {
  const status = await reconcileService.clearVerification(
    req.workspaceId,
    req.params.accountId as string
  );

  return ApiResponse.ok(res, status);
});

export const parseStatementFile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw ApiError.badRequest('No file was uploaded.');
  }

  return ApiResponse.ok(res, reconcileService.parseStatement(req.file));
});

export const compareStatementRows = asyncHandler(async (req: Request, res: Response) => {
  const comparison = await reconcileService.compareStatements(
    req.workspaceId,
    req.params.accountId as string,
    req.validatedBody as CompareStatementsDTO
  );

  return ApiResponse.ok(res, comparison);
});

export const applyReconcileChanges = asyncHandler(async (req: Request, res: Response) => {
  const result = await reconcileService.applyChanges(
    req.workspaceId,
    req.userId,
    req.params.accountId as string,
    req.validatedBody as ApplyReconcileDTO
  );

  return ApiResponse.ok(res, result);
});

export const addBalancingEntry = asyncHandler(async (req: Request, res: Response) => {
  const status = await reconcileService.addBalancingEntry(
    req.workspaceId,
    req.userId,
    req.params.accountId as string,
    req.validatedBody as AddBalancingEntryDTO
  );

  return ApiResponse.created(res, status);
});
