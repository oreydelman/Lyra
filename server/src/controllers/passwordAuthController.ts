import {
  EmailCodeDto,
  PasswordLoginDto,
  PasswordResetDto,
  SetPasswordDto,
  SignupLinkDto,
  SignupStartDto,
} from '@lyra/shared';
import { Request, Response } from 'express';

import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import * as passwordAuthService from '../services/passwordAuthService';

const toContext = (req: Request): passwordAuthService.RequestContext => ({
  ip: req.ip ?? 'unknown',
  locale: req.get('x-app-locale') === 'en' ? 'en' : 'he',
});

export const startSignup = asyncHandler(async (req: Request, res: Response) =>
  ApiResponse.ok(
    res,
    await passwordAuthService.startSignup(req.validatedBody as SignupStartDto, toContext(req))
  )
);

export const verifySignup = asyncHandler(async (req: Request, res: Response) =>
  ApiResponse.ok(
    res,
    await passwordAuthService.verifySignup(req.validatedBody as EmailCodeDto, toContext(req))
  )
);

export const linkSignupPassword = asyncHandler(async (req: Request, res: Response) =>
  ApiResponse.ok(
    res,
    await passwordAuthService.linkSignupPassword(req.validatedBody as SignupLinkDto, toContext(req))
  )
);

export const loginWithPassword = asyncHandler(async (req: Request, res: Response) =>
  ApiResponse.ok(
    res,
    await passwordAuthService.loginWithPassword(
      req.validatedBody as PasswordLoginDto,
      toContext(req)
    )
  )
);

export const requestPasswordReset = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.validatedBody as { email: string };
  const { response, delivery } = await passwordAuthService.requestPasswordReset(
    email,
    toContext(req)
  );
  void delivery;

  return ApiResponse.ok(res, response);
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) =>
  ApiResponse.ok(
    res,
    await passwordAuthService.resetPassword(req.validatedBody as PasswordResetDto, toContext(req))
  )
);

export const requestSetPasswordCode = asyncHandler(async (req: Request, res: Response) =>
  ApiResponse.ok(res, await passwordAuthService.requestSetPasswordCode(req.userId, toContext(req)))
);

export const setPassword = asyncHandler(async (req: Request, res: Response) => {
  const { password, code } = req.validatedBody as SetPasswordDto;
  const result = await passwordAuthService.setPasswordForUser(
    { userId: req.userId, tokenIssuedAt: req.tokenIssuedAt, password, code },
    toContext(req)
  );

  return ApiResponse.ok(res, result);
});
