import { PublicWrapStepSchema } from '@lyra/shared';
import { Router } from 'express';

import { publicWrapStepLimiter } from '../config/rateLimiters';
import { countPublicWrapStepController } from '../controllers/analyticsController';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.post(
  '/steps',
  publicWrapStepLimiter,
  validateBody(PublicWrapStepSchema),
  countPublicWrapStepController
);

export default router;
