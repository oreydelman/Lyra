import { Request, Response } from 'express';

import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  ApproveMcpAuthorizationDTO,
  CategoryHistoryQuery,
  CreatePersonalMcpTokenDTO,
  SetCategoryEditingDTO,
} from '../schemas/mcpConnectionSchemas';
import * as categoryHistory from '../services/mcp/categoryChanges/categoryHistory';
import { undoInApp } from '../services/mcp/categoryChanges/undoCategoryChanges';
import * as mcpConnectionService from '../services/mcp/mcpConnectionService';
import * as mcpOAuthService from '../services/mcp/mcpOAuthService';

export const getAuthorizationRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await mcpOAuthService.getConsentRequest(String(req.params.requestId), req.userId);

  return ApiResponse.ok(res, request);
});

export const approveAuthorizationRequest = asyncHandler(async (req: Request, res: Response) => {
  const approval = req.validatedBody as ApproveMcpAuthorizationDTO;
  const result = await mcpOAuthService.approveRequest(
    String(req.params.requestId),
    req.userId,
    approval
  );

  return ApiResponse.ok(res, result);
});

export const denyAuthorizationRequest = asyncHandler(async (req: Request, res: Response) => {
  const result = await mcpOAuthService.denyRequest(String(req.params.requestId));

  return ApiResponse.ok(res, result);
});

export const listConnections = asyncHandler(async (req: Request, res: Response) => {
  const connections = await mcpConnectionService.listConnections(req.userId);

  return ApiResponse.ok(res, connections);
});

export const revokeConnection = asyncHandler(async (req: Request, res: Response) => {
  await mcpConnectionService.revokeConnectionForUser(req.userId, String(req.params.id));

  return ApiResponse.ok(res, { revoked: true });
});

export const createPersonalToken = asyncHandler(async (req: Request, res: Response) => {
  const input = req.validatedBody as CreatePersonalMcpTokenDTO;
  const result = await mcpConnectionService.createPersonalConnection(req.userId, input);

  return ApiResponse.created(res, result);
});

export const setCategoryEditing = asyncHandler(async (req: Request, res: Response) => {
  const { isAllowed } = req.validatedBody as SetCategoryEditingDTO;
  const connection = await mcpConnectionService.setCategoryEditing(
    req.userId,
    String(req.params.id),
    isAllowed
  );

  return ApiResponse.ok(res, connection);
});

export const listCategoryBatches = asyncHandler(async (req: Request, res: Response) => {
  const { skip } = req.validatedQuery as CategoryHistoryQuery;
  const history = await categoryHistory.listCategoryBatches(req.workspaceId, skip);

  return ApiResponse.ok(res, history);
});

export const undoCategoryBatch = asyncHandler(async (req: Request, res: Response) => {
  const { batch } = await undoInApp(String(req.params.id), req.workspaceId, req.userId);
  const [view] = await categoryHistory.presentBatches([batch], req.workspaceId);

  return ApiResponse.ok(res, view);
});
