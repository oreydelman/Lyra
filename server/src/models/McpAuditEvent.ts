import mongoose, { Schema, Types } from 'mongoose';

const MCP_AUDIT_EVENT_TYPES = [
  'MCP_CONNECTED',
  'MCP_REVOKED',
  'MCP_TOKEN_USED',
  'MCP_REFRESH_REUSE_DETECTED',
  'MCP_EDITING_ALLOWED',
  'MCP_EDITING_STOPPED',
  'MCP_CATEGORIES_CHANGED',
  'MCP_CATEGORIES_RESTORED',
] as const;

export type McpAuditEventType = (typeof MCP_AUDIT_EVENT_TYPES)[number];

export interface IMcpAuditEvent {
  _id: Types.ObjectId;
  type: McpAuditEventType;
  // Null once the user deletes their account: the event stays as an audit record, unlinked.
  userId: Types.ObjectId | null;
  connectionId: Types.ObjectId;
  clientId?: string;
  detail?: string;
  createdAt?: Date;
}

// Audit class: records who granted, used and revoked AI access to financial data, and what was
// changed through it. 365-day TTL (not 7 years) because this collection covers only MCP access, not
// every audit event in the app. `detail` holds the JSON-RPC method / tool name, a reason, or a batch
// id with a count — never arguments or names, which carry user data.
const McpAuditEventSchema = new Schema<IMcpAuditEvent>(
  {
    type: {
      type: String,
      enum: MCP_AUDIT_EVENT_TYPES,
      required: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    connectionId: { type: Schema.Types.ObjectId, ref: 'McpConnection', required: true },
    clientId: { type: String },
    detail: { type: String, maxlength: 100 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'mcp_audit_events' }
);

McpAuditEventSchema.index({ userId: 1, createdAt: -1 });
McpAuditEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 });

export default mongoose.model<IMcpAuditEvent>('McpAuditEvent', McpAuditEventSchema);
