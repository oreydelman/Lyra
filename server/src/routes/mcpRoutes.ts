import { Router } from 'express';

import {
  approveAuthorizationRequest,
  createPersonalToken,
  denyAuthorizationRequest,
  getAuthorizationRequest,
  listCategoryBatches,
  listConnections,
  revokeConnection,
  setCategoryEditing,
  undoCategoryBatch,
} from '../controllers/mcpConnectionController';
import { validateBody, validateQuery } from '../middlewares/validate';
import {
  ApproveMcpAuthorizationSchema,
  CategoryHistoryQuerySchema,
  CreatePersonalMcpTokenSchema,
  SetCategoryEditingSchema,
} from '../schemas/mcpConnectionSchemas';

const router = Router();

router.get('/oauth/requests/:requestId', getAuthorizationRequest);
router.post(
  '/oauth/requests/:requestId/approve',
  validateBody(ApproveMcpAuthorizationSchema),
  approveAuthorizationRequest
);
router.post('/oauth/requests/:requestId/deny', denyAuthorizationRequest);
router.get('/connections', listConnections);
router.post(
  '/connections/personal',
  validateBody(CreatePersonalMcpTokenSchema),
  createPersonalToken
);
router.put(
  '/connections/:id/category-editing',
  validateBody(SetCategoryEditingSchema),
  setCategoryEditing
);
router.delete('/connections/:id', revokeConnection);
router.get('/category-batches', validateQuery(CategoryHistoryQuerySchema), listCategoryBatches);
router.post('/category-batches/:id/undo', undoCategoryBatch);

export default router;
