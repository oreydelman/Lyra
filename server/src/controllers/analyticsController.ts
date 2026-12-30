import {
  AppCrashedDTO,
  FirstTransactionStartedDTO,
  ImportFailedDTO,
  PublicWrapStepDTO,
  SignupStepDTO,
  YearWrapStepDTO,
} from '@lyra/shared';
import { Request, Response } from 'express';

import { ApiError } from '../errors/ApiError';
import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  AnnouncementTourBody,
  ReconcileStepBody,
  ShareClickBody,
} from '../schemas/analyticsSchemas';
import * as analyticsService from '../services/analyticsService';

export const trackShareClickController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw ApiError.unauthorized('Unauthorized');
  }

  const { method } = req.body as ShareClickBody;
  await analyticsService.recordShareClick(req.userId, method);

  return ApiResponse.ok(res, { tracked: true });
});

export const trackPwaInstallController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw ApiError.unauthorized('Unauthorized');
  }

  await analyticsService.recordPwaInstall(req.userId);

  return ApiResponse.ok(res, { tracked: true });
});

export const trackCategoryTrendsViewController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.userId) {
      throw ApiError.unauthorized('Unauthorized');
    }

    await analyticsService.recordCategoryTrendsView(req.userId);

    return ApiResponse.ok(res, { tracked: true });
  }
);

export const trackAnnouncementTourController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw ApiError.unauthorized('Unauthorized');
  }

  const { announcementId, outcome } = req.body as AnnouncementTourBody;
  await analyticsService.recordAnnouncementTour(req.userId, announcementId, outcome);

  return ApiResponse.ok(res, { tracked: true });
});

export const trackImportFailedController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw ApiError.unauthorized('Unauthorized');
  }

  const { reason } = req.validatedBody as ImportFailedDTO;
  await analyticsService.recordImportFailure(req.userId, reason);

  return ApiResponse.ok(res, { tracked: true });
});

export const trackFirstTransactionStartedController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw ApiError.unauthorized('Unauthorized');
  }

  const { entry } = req.validatedBody as FirstTransactionStartedDTO;
  await analyticsService.recordFirstTransactionStarted(req.userId, entry);

  return ApiResponse.ok(res, { tracked: true });
});

export const trackAppCrashedController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw ApiError.unauthorized('Unauthorized');
  }

  const { page, description } = req.validatedBody as AppCrashedDTO;
  await analyticsService.recordAppCrash(req.userId, page, description);

  return ApiResponse.ok(res, { tracked: true });
});

export const trackReconcileStepController = asyncHandler(async (req: Request, res: Response) => {
  const { step } = req.validatedBody as ReconcileStepBody;

  await analyticsService.track(req.userId, `reconcile_${step}`);

  return ApiResponse.ok(res, { tracked: true });
});

export const trackYearWrapStepController = asyncHandler(async (req: Request, res: Response) => {
  const { step, entry } = req.validatedBody as YearWrapStepDTO;
  await analyticsService.recordYearWrapStep(req.userId, step, entry);

  return ApiResponse.ok(res, { tracked: true });
});

export const countPublicWrapStepController = asyncHandler(async (req: Request, res: Response) => {
  const { step } = req.validatedBody as PublicWrapStepDTO;
  await analyticsService.countPublicWrapStep(step);

  return ApiResponse.ok(res, { tracked: true });
});

export const countSignupStepController = asyncHandler(async (req: Request, res: Response) => {
  await analyticsService.countSignupStep(req.validatedBody as SignupStepDTO);

  return ApiResponse.ok(res, { tracked: true });
});
