import { ClientSession, Types } from 'mongoose';

import { McpAuditEventType } from '../../models/McpAuditEvent';
import { IMcpConnection } from '../../models/McpConnection';
import * as mcpAuditEventRepository from '../../repositories/mcpAuditEventRepository';

const MAX_DETAIL_LENGTH = 100;

interface CategoryBatchEvent {
  batchId: Types.ObjectId;
  connectionId: Types.ObjectId;
  // Who acted, which for an undo in the app can be another member than the one whose AI changed it.
  userId: string;
  count: number;
}

const record = (type: McpAuditEventType, connection: IMcpConnection, detail?: string) =>
  mcpAuditEventRepository.insert({
    type,
    userId: connection.userId,
    connectionId: connection._id,
    clientId: connection.clientId,
    detail: detail?.slice(0, MAX_DETAIL_LENGTH),
  });

export const recordConnected = (connection: IMcpConnection) =>
  record('MCP_CONNECTED', connection, connection.kind);

export const recordRevoked = (connection: IMcpConnection, reason: string) =>
  record('MCP_REVOKED', connection, reason);

export const recordRefreshReuse = (connection: IMcpConnection) =>
  record('MCP_REFRESH_REUSE_DETECTED', connection);

export const recordTokenUsed = (
  auth: { userId: string; connectionId: string; clientId: string },
  detail: string
) =>
  mcpAuditEventRepository.insert({
    type: 'MCP_TOKEN_USED',
    userId: new Types.ObjectId(auth.userId),
    connectionId: new Types.ObjectId(auth.connectionId),
    clientId: auth.clientId,
    detail: detail.slice(0, MAX_DETAIL_LENGTH),
  });

export const recordEditingAllowed = (connection: IMcpConnection, reason: string) =>
  record('MCP_EDITING_ALLOWED', connection, reason);

export const recordEditingStopped = (connection: IMcpConnection, reason: string) =>
  record('MCP_EDITING_STOPPED', connection, reason);

export const recordCategoryBatch = (
  type: 'MCP_CATEGORIES_CHANGED' | 'MCP_CATEGORIES_RESTORED',
  { batchId, connectionId, userId, count }: CategoryBatchEvent,
  session: ClientSession
) =>
  mcpAuditEventRepository.insert(
    { type, userId: new Types.ObjectId(userId), connectionId, detail: `${batchId}:${count}` },
    session
  );
