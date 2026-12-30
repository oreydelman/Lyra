import { SignupStepSchema } from '@lyra/shared';
import { Router } from 'express';

import { publicSignupStepLimiter } from '../config/rateLimiters';
import { countSignupStepController } from '../controllers/analyticsController';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.post(
  '/steps',
  publicSignupStepLimiter,
  validateBody(SignupStepSchema),
  countSignupStepController
);

export default router;
