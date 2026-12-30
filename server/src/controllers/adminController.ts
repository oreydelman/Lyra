import { Request, Response } from 'express';

import { ApiError } from '../errors/ApiError';
import { ApiResponse } from '../http/ApiResponse';
import { runBalanceBreakdownJob } from '../jobs/balanceBreakdownJob';
import { restoreDebugSnapshot } from '../jobs/restoreDebugSnapshotJob';
import { runForDebugUser } from '../jobs/runForDebugUserJob';
import { asyncHandler } from '../middlewares/asyncHandler';
import * as debugSnapshotRepository from '../repositories/debugSnapshotRepository';
import { ChangeUserPremiumBody, ChangeUserRoleBody } from '../schemas/adminSchemas';
import * as adminFailureService from '../services/adminFailureService';
import * as adminService from '../services/adminService';
import * as adminSignupService from '../services/adminSignupService';
import * as adminSnapshotService from '../services/adminSnapshotService';
import * as adminYearWrapService from '../services/adminYearWrapService';
import * as retentionService from '../services/retentionService';

export const getKpiOverview = asyncHandler(async (_req: Request, res: Response) => {
  const overview = await adminService.getKpiOverview();

  return ApiResponse.ok(res, overview);
});

export const getAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  const analytics = await adminService.getAnalytics();

  return ApiResponse.ok(res, analytics);
});

export const getFailures = asyncHandler(async (_req: Request, res: Response) => {
  const failures = await adminFailureService.getFailureReport();

  return ApiResponse.ok(res, failures);
});

export const getSignupReport = asyncHandler(async (_req: Request, res: Response) => {
  const report = await adminSignupService.getSignupReport();

  return ApiResponse.ok(res, report);
});

export const getYearWrapReport = asyncHandler(async (_req: Request, res: Response) => {
  const report = await adminYearWrapService.getYearWrapReport();

  return ApiResponse.ok(res, report);
});

export const getRetention = asyncHandler(async (_req: Request, res: Response) => {
  const retention = await retentionService.getRetentionReport();

  return ApiResponse.ok(res, retention);
});

export const getSnapshot = asyncHandler(async (_req: Request, res: Response) => {
  const snapshot = await adminSnapshotService.getSnapshot();

  return ApiResponse.ok(res, snapshot);
});

const DEFAULT_ACTIVITY_LIMIT = 20;
const MAX_ACTIVITY_LIMIT = 100;

export const getRecentActivity = asyncHandler(async (req: Request, res: Response) => {
  const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;

  const requestedLimit = Number(req.query.limit ?? DEFAULT_ACTIVITY_LIMIT);
  const limit = Number.isFinite(requestedLimit) && requestedLimit > 0
    ? Math.min(Math.floor(requestedLimit), MAX_ACTIVITY_LIMIT)
    : DEFAULT_ACTIVITY_LIMIT;

  if (cursor && Number.isNaN(new Date(cursor).getTime())) {
    throw ApiError.badRequest('Invalid cursor');
  }

  const page = await adminService.getRecentActivity(cursor, limit);

  return ApiResponse.ok(res, page);
});

export const getAllUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await adminService.getAllUsers();

  return ApiResponse.ok(res, users);
});

export const getUserSummary = asyncHandler(async (req: Request, res: Response) => {
  const summary = await adminService.getUserSummary(req.params.id as string);

  return ApiResponse.ok(res, summary);
});

export const changeUserRole = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.validatedBody as ChangeUserRoleBody;
  const result = await adminService.changeUserRole(req.userId, req.params.id as string, role);

  return ApiResponse.ok(res, result);
});

export const changeUserPremium = asyncHandler(async (req: Request, res: Response) => {
  const { isPremium } = req.validatedBody as ChangeUserPremiumBody;
  const result = await adminService.changeUserPremium(req.userId, req.params.id as string, isPremium);

  return ApiResponse.ok(res, result);
});

export const getLoginEvents = asyncHandler(async (req: Request, res: Response) => {
  const days = Number(req.query.days ?? 7);

  if (Number.isNaN(days) || days <= 0) {
    throw ApiError.badRequest('Days must be a positive number');
  }

  const events = await adminService.getLoginEvents(days);

  return ApiResponse.ok(res, events);
});

export const runDebugForMe = asyncHandler(async (_req: Request, res: Response) => {
  const summary = await runForDebugUser();

  return ApiResponse.ok(res, summary);
});

export const restoreDebugForMe = asyncHandler(async (req: Request, res: Response) => {
  const snapshotId =
    typeof req.body?.snapshotId === 'string' ? req.body.snapshotId : undefined;

  const summary = await restoreDebugSnapshot({ snapshotId });

  return ApiResponse.ok(res, summary);
});

export const getDebugSnapshots = asyncHandler(async (req: Request, res: Response) => {
  const snapshots = await debugSnapshotRepository.findManyByUser(req.userId, 20);

  return ApiResponse.ok(res, snapshots);
});

export const deleteDebugSnapshot = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await debugSnapshotRepository.removeById(req.params.id as string, req.userId);

  if (!deleted) {
    throw ApiError.notFound('Snapshot not found');
  }

  return ApiResponse.ok(res, { deleted: true });
});

export const getBalanceBreakdown = asyncHandler(async (req: Request, res: Response) => {
  const accountId =
    typeof req.query.accountId === 'string' ? req.query.accountId : undefined;

  const result = await runBalanceBreakdownJob({ accountId });

  return ApiResponse.ok(res, result);
});
