import { MCP_CONFIG } from '../../config/mcp';

export interface McpAccess {
  // Comments, who added what, purchases and members. Approvals from before these were offered lack it.
  details: boolean;
  files: boolean;
}

// A missing files choice means the approval came from an older cached screen, which never told the
// user about comments, members or files, so it only grants what that screen listed.
export const scopesForApproval = (includeFiles?: boolean): string[] => {
  if (includeFiles === undefined) {
    return [MCP_CONFIG.readScope];
  }

  return [
    MCP_CONFIG.readScope,
    MCP_CONFIG.detailsScope,
    ...(includeFiles ? [MCP_CONFIG.filesScope] : []),
  ];
};

export const accessFromScopes = (scopes: string[]): McpAccess => ({
  details: scopes.includes(MCP_CONFIG.detailsScope),
  files: scopes.includes(MCP_CONFIG.filesScope),
});
