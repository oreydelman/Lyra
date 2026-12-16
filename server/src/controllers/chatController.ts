import { Request, Response } from 'express';

import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import { SendChatMessageDTO } from '../schemas/chatSchemas';
import * as chatService from '../services/chatService';

export const sendMessage = asyncHandler(async (req: Request, res: Response) => {
  const { message, conversationHistory, currentDate, currentYear, currentMonth } =
    req.validatedBody as SendChatMessageDTO;

  const reply = await chatService.chat({
    userId: req.userId,
    message,
    conversationHistory,
    date: { currentDate, currentYear, currentMonth },
    isAdmin: req.userRole === 'admin',
  });

  return ApiResponse.ok(res, reply);
});
