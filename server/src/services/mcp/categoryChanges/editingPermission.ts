import { ClientSession } from 'mongoose';

import { MCP_CONFIG } from '../../../config/mcp';
import { ApiError } from '../../../errors/ApiError';
import { IMcpConnection } from '../../../models/McpConnection';
import * as mcpCredentialRepository from '../../../repositories/mcpCredentialRepository';
import * as workspaceMemberRepository from '../../../repositories/workspaceMemberRepository';

// Who is asking, taken from the verified token and never from what the assistant sent.
export interface EditorIdentity {
  userId: string;
  workspaceId: string;
  connectionId: string;
}

export const EDITING_IS_OFF =
  'Changing categories is off for this connection. The user can turn it on in Lyra: Settings › Connect AI › Change categories (in Hebrew: הגדרות › חיבור ל-AI › שינוי קטגוריות). Nothing was changed.';

// Reads the switch and the membership from the database each time, so turning editing off or
// leaving the household counts from that moment on.
export const requireEditingPermission = async (
  identity: EditorIdentity,
  session?: ClientSession
): Promise<IMcpConnection> => {
  const connection = await mcpCredentialRepository.findConnectionWithScope(
    identity,
    MCP_CONFIG.categoriesScope,
    session
  );
  const member =
    connection &&
    (await workspaceMemberRepository.findOne(identity.workspaceId, identity.userId, session));

  if (!connection || !member) {
    throw ApiError.forbidden(EDITING_IS_OFF);
  }

  return connection;
};
