import express from 'express';

import { exportLimiter } from '../config/rateLimiters';
import {
  completeOnboardingController,
  deleteUser,
  exportUserDataController,
  getStorageUsageController,
  markPremiumGiftSeenController,
  setActiveWorkspaceController,
  updateAnalyticsConsentController,
  updatePreferencesController,
} from '../controllers/userController';
import { validateBody } from '../middlewares/validate';
import {
  CompleteOnboardingSchema,
  DeleteUserSchema,
  SetActiveWorkspaceSchema,
  UpdateAnalyticsConsentSchema,
  UpdatePreferencesSchema,
} from '../schemas/userSchemas';

const router = express.Router();

router.get('/me/export', exportLimiter, exportUserDataController);
router.get('/me/storage', getStorageUsageController);
router.patch('/me/premium-gift', markPremiumGiftSeenController);
router.patch('/me', validateBody(CompleteOnboardingSchema), completeOnboardingController);
router.patch('/me/preferences', validateBody(UpdatePreferencesSchema), updatePreferencesController);
router.patch(
  '/me/active-workspace',
  validateBody(SetActiveWorkspaceSchema),
  setActiveWorkspaceController
);
router.patch(
  '/me/consent',
  validateBody(UpdateAnalyticsConsentSchema),
  updateAnalyticsConsentController
);
router.delete('/:userId', validateBody(DeleteUserSchema), deleteUser);

export default router;
