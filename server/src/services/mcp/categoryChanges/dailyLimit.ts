import { ClientSession, Types } from 'mongoose';

import { MCP_CONFIG } from '../../../config/mcp';
import { ApiError } from '../../../errors/ApiError';
import * as mcpCategoryBatchRepository from '../../../repositories/mcpCategoryBatchRepository';

const DAY_MS = 24 * 60 * 60 * 1000;

// An assistant stuck in a loop could otherwise bury the history under batches to undo one by one.
export const assertWithinDailyLimit = async (
  connectionId: Types.ObjectId,
  changeCount: number,
  session?: ClientSession
) => {
  const changedToday = await mcpCategoryBatchRepository.countChangesSince(
    connectionId,
    new Date(Date.now() - DAY_MS),
    session
  );

  if (changedToday + changeCount > MCP_CONFIG.maxChangesPerDay) {
    throw ApiError.tooManyRequests(
      `This connection can change ${MCP_CONFIG.maxChangesPerDay} expenses in 24 hours and already changed ${changedToday}. Nothing was changed now. Try again tomorrow.`
    );
  }
};
