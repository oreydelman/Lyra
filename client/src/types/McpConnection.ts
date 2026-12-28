import { WorkspaceType } from '@/types/Workspace';

export type McpConnectionKind = 'oauth' | 'personal';

export interface McpAccess {
  details: boolean;
  files: boolean;
  categories: boolean;
}

export interface ApproveMcpConsentInput {
  requestId: string;
  workspaceId: string;
  includeFiles: boolean;
  allowCategoryEditing: boolean;
}

export interface McpConsentWorkspace {
  id: string;
  name: string;
  type: WorkspaceType;
  isActive: boolean;
}

export interface McpConsentRequest {
  requestId: string;
  clientName: string;
  redirectHost: string;
  scopes: string[];
  expiresAt: string;
  workspaces: McpConsentWorkspace[];
}

export interface McpRedirect {
  redirectUrl: string;
}

export interface McpConnection {
  id: string;
  name: string;
  kind: McpConnectionKind;
  workspaceId: string;
  workspaceName: string;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  access: McpAccess;
  // Connected before changing categories existed, so the app may not offer it yet.
  mayNeedReconnect: boolean;
}

export interface CreatePersonalTokenInput {
  workspaceId: string;
  name: string;
  includeFiles: boolean;
}

export interface CreatedPersonalToken {
  connection: McpConnection;
  token: string;
  mcpUrl: string;
}
