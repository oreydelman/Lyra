import { MCP_CONFIG } from '../../config/mcp';
import type { IMcpConnection } from '../../models/McpConnection';

export interface McpAccess {
  // Comments, who added what, purchases and members. Approvals from before these were offered lack it.
  details: boolean;
  files: boolean;
  // The only thing a connection may ever change, and only while the user keeps it on.
  categories: boolean;
}

export interface ApprovalChoice {
  includeFiles?: boolean;
  allowCategoryEditing?: boolean;
}

// A missing files choice means the approval came from an older cached screen, which never told the
// user about comments, members or files, so it only grants what that screen listed. Editing needs
// the user's own check mark: anything but a sent `true` leaves it off.
export const scopesForApproval = ({ includeFiles, allowCategoryEditing }: ApprovalChoice) => [
  MCP_CONFIG.readScope,
  ...(includeFiles === undefined ? [] : [MCP_CONFIG.detailsScope]),
  ...(includeFiles ? [MCP_CONFIG.filesScope] : []),
  ...(allowCategoryEditing === true ? [MCP_CONFIG.categoriesScope] : []),
];

// A personal token never edits, whatever its record says.
export const accessOf = ({
  scopes,
  kind,
}: Pick<IMcpConnection, 'scopes' | 'kind'>): McpAccess => ({
  details: scopes.includes(MCP_CONFIG.detailsScope),
  files: scopes.includes(MCP_CONFIG.filesScope),
  categories: kind === 'oauth' && scopes.includes(MCP_CONFIG.categoriesScope),
});
