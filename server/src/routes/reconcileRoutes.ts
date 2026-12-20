import { Router } from 'express';

import {
  addReconciledRows,
  compareStatementRows,
  getReconcileStatus,
  parseStatementFile,
  unverifyBalance,
  verifyBalance,
} from '../controllers/reconcileController';
import { statementUpload } from '../middlewares/statementUpload';
import { validateBody } from '../middlewares/validate';
import { AddReconciledRowsSchema, CompareStatementsSchema } from '../schemas/reconcileSchemas';

const router = Router({ mergeParams: true });

router.get('/', getReconcileStatus);
router.post('/verify', verifyBalance);
router.delete('/verify', unverifyBalance);
router.post('/files', statementUpload, parseStatementFile);
router.post('/compare', validateBody(CompareStatementsSchema), compareStatementRows);
router.post('/rows', validateBody(AddReconciledRowsSchema), addReconciledRows);

export default router;
