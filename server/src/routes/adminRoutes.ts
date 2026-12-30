import { Router } from 'express';

import { backupLimiter } from '../config/rateLimiters';
import {
  changeUserPremium,
  changeUserRole,
  deleteDebugSnapshot,
  getAllUsers,
  getAnalytics,
  getBalanceBreakdown,
  getDebugSnapshots,
  getFailures,
  getKpiOverview,
  getLoginEvents,
  getRecentActivity,
  getRetention,
  getSignupReport,
  getSnapshot,
  getUserSummary,
  getYearWrapReport,
  restoreDebugForMe,
  runDebugForMe,
} from '../controllers/adminController';
import { downloadFullBackupController } from '../controllers/backupController';
import { requireAdmin } from '../middlewares/requireAdmin';
import { validateBody } from '../middlewares/validate';
import { ChangeUserPremiumSchema, ChangeUserRoleSchema } from '../schemas/adminSchemas';

const router = Router();

router.get('/overview', requireAdmin, getKpiOverview);
router.get('/activity', requireAdmin, getLoginEvents);
router.get('/analytics', requireAdmin, getAnalytics);
router.get('/analytics/activity', requireAdmin, getRecentActivity);
router.get('/retention', requireAdmin, getRetention);
router.get('/failures', requireAdmin, getFailures);
router.get('/signups', requireAdmin, getSignupReport);
router.get('/year-wrap', requireAdmin, getYearWrapReport);
router.get('/snapshot', requireAdmin, getSnapshot);
router.get('/users', requireAdmin, getAllUsers);
router.get('/users/:id/summary', requireAdmin, getUserSummary);
router.patch('/users/:id/role', requireAdmin, validateBody(ChangeUserRoleSchema), changeUserRole);
router.patch('/users/:id/premium', requireAdmin, validateBody(ChangeUserPremiumSchema), changeUserPremium);

router.post('/debug/run-for-me', requireAdmin, runDebugForMe);
router.post('/debug/restore-for-me', requireAdmin, restoreDebugForMe);
router.get('/debug/snapshots', requireAdmin, getDebugSnapshots);
router.delete('/debug/snapshots/:id', requireAdmin, deleteDebugSnapshot);
router.get('/debug/balance-breakdown', requireAdmin, getBalanceBreakdown);

if (process.env.ENABLE_DB_BACKUP === 'true') {
  router.get('/backup', requireAdmin, backupLimiter, downloadFullBackupController);
}

export default router;
