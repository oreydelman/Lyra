const MCP_PUBLIC_URL = process.env.MCP_PUBLIC_URL ?? 'http://localhost:5000';

export const MCP_CONFIG = {
  issuerUrl: new URL(MCP_PUBLIC_URL),
  resourceUrl: new URL('/mcp', MCP_PUBLIC_URL),
  consentPageUrl: `${process.env.APP_URL ?? 'http://localhost:3000'}/oauth/consent`,
  serverName: 'lyra',
  readScope: 'mcp:read',
  detailsScope: 'mcp:details',
  filesScope: 'mcp:files',
  categoriesScope: 'mcp:categories',
  // Claude keeps its list of tools for a while, so a connection made before this release may not
  // see the category tools until it is connected again.
  categoryToolsReleasedAt: new Date('2026-12-29T00:00:00.000Z'),
  maxChangesPerBatch: 50,
  maxChangesPerDay: 500,
  maxOpenPreviews: 100,
  categoryPreviewTtlMs: 60 * 60 * 1000,
  categoryHistoryTtlMs: 365 * 24 * 60 * 60 * 1000,
  authorizationRequestTtlMs: 10 * 60 * 1000,
  authorizationCodeTtlMs: 60 * 1000,
  accessTokenTtlMs: 60 * 60 * 1000,
  refreshTokenTtlMs: 30 * 24 * 60 * 60 * 1000,
  personalTokenTtlMs: 90 * 24 * 60 * 60 * 1000,
  lastUsedWriteIntervalMs: 60 * 1000,
} as const;
