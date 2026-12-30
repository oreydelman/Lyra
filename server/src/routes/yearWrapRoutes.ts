import express from 'express';

import { getYearWrap } from '../controllers/yearWrapController';

const router = express.Router();

router.get('/', getYearWrap);

export default router;
