import { Router } from 'express';

import {
  checkDuplicates,
  getImportPreview,
  importTransactions,
} from '../controllers/importController';
import { statementUpload } from '../middlewares/statementUpload';
import { validateBody } from '../middlewares/validate';
import { CheckDuplicatesSchema, ImportTransactionsSchema } from '../schemas/importSchemas';

const router = Router();

router.post('/preview', statementUpload, getImportPreview);
router.post('/transactions', validateBody(ImportTransactionsSchema), importTransactions);
router.post('/check-duplicates', validateBody(CheckDuplicatesSchema), checkDuplicates);

export default router;
