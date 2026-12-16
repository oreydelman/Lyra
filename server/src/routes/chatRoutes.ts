import { Router } from 'express';

import { chatLimiter } from '../config/rateLimiters';
import { sendMessage } from '../controllers/chatController';
import { requireAdmin } from '../middlewares/requireAdmin';
import { validateBody } from '../middlewares/validate';
import { SendChatMessageSchema } from '../schemas/chatSchemas';

const router = Router();

router.post('/', requireAdmin, chatLimiter, validateBody(SendChatMessageSchema), sendMessage);

export default router;
