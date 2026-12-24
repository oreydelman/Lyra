import { Router } from 'express';

import {
  addBalancingEntry,
  applyReconcileChanges,
  compareStatementRows,
  getReconcileStatus,
  parseStatementFile,
  unverifyBalance,
  verifyBalance,
} from '../controllers/reconcileController';
import { statementUpload } from '../middlewares/statementUpload';
import { validateBody } from '../middlewares/validate';
import {
  AddBalancingEntrySchema,
  ApplyReconcileSchema,
  CompareStatementsSchema,
} from '../schemas/reconcileSchemas';

const router = Router({ mergeParams: true });

router.get('/', getReconcileStatus);
router.post('/verify', verifyBalance);
router.delete('/verify', unverifyBalance);
router.post('/files', statementUpload, parseStatementFile);
router.post('/compare', validateBody(CompareStatementsSchema), compareStatementRows);
router.post('/rows', validateBody(ApplyReconcileSchema), applyReconcileChanges);
router.post('/balancing', validateBody(AddBalancingEntrySchema), addBalancingEntry);

export default router;
