import {
  AppCrashedSchema,
  FirstTransactionStartedSchema,
  ImportFailedSchema,
  YearWrapStepSchema,
} from '@lyra/shared';
import express from 'express';

import {
  trackAnnouncementTourController,
  trackAppCrashedController,
  trackCategoryTrendsViewController,
  trackFirstTransactionStartedController,
  trackImportFailedController,
  trackPwaInstallController,
  trackReconcileStepController,
  trackShareClickController,
  trackYearWrapStepController,
} from '../controllers/analyticsController';
import { validateBody } from '../middlewares/validate';
import {
  AnnouncementTourSchema,
  ReconcileStepSchema,
  ShareClickSchema,
} from '../schemas/analyticsSchemas';

const router = express.Router();

router.post('/share-click', validateBody(ShareClickSchema), trackShareClickController);
router.post('/pwa-install', trackPwaInstallController);
router.post('/category-trends-view', trackCategoryTrendsViewController);
router.post(
  '/announcement-tour',
  validateBody(AnnouncementTourSchema),
  trackAnnouncementTourController
);

router.post('/import-failed', validateBody(ImportFailedSchema), trackImportFailedController);
router.post(
  '/first-transaction-started',
  validateBody(FirstTransactionStartedSchema),
  trackFirstTransactionStartedController
);
router.post('/app-crashed', validateBody(AppCrashedSchema), trackAppCrashedController);
router.post('/reconcile', validateBody(ReconcileStepSchema), trackReconcileStepController);
router.post('/year-wrap', validateBody(YearWrapStepSchema), trackYearWrapStepController);

export default router;
