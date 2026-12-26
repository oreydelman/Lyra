import { Request, Response } from 'express';

import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import * as yearWrapService from '../services/yearWrapService';

export const getYearWrap = asyncHandler(async (req: Request, res: Response) => {
  const yearWrap = await yearWrapService.getYearWrap(req.workspaceId);

  return ApiResponse.ok(res, yearWrap);
});
