import archiver, { Archiver } from 'archiver';
import type { Model } from 'mongoose';
import { Readable, Transform } from 'stream';

import Account from '../models/Account';
import AnalyticsEvent from '../models/AnalyticsEvent';
import AttachmentFile from '../models/AttachmentFile';
import Budget from '../models/Budget';
import Category from '../models/Category';
import Goal from '../models/Goal';
import InvestmentPurchase from '../models/InvestmentPurchase';
import MerchantRule from '../models/MerchantRule';
import PaymentMethod from '../models/PaymentMethod';
import RecurringTemplate from '../models/RecurringTemplate';
import Transaction from '../models/Transaction';
import User from '../models/User';
import UserActivityEvent from '../models/UserActivityEvent';
import Workspace from '../models/Workspace';
import WorkspaceInvitation from '../models/WorkspaceInvitation';
import WorkspaceMember from '../models/WorkspaceMember';

// Explicit, hardcoded list. DO NOT switch to mongoose.connection.db.listCollections() —
// a restore script depends on this exact set, and a newly-added model must require a
// deliberate edit here before it lands in a backup.
// Each name must be the MongoDB collection name, because the restore writes to it.
const COLLECTIONS: ReadonlyArray<{ name: string; model: Model<unknown>; hiddenFields?: string }> = [
  { name: 'accounts.json', model: Account as unknown as Model<unknown> },
  { name: 'categories.json', model: Category as unknown as Model<unknown> },
  { name: 'transactions.json', model: Transaction as unknown as Model<unknown> },
  { name: 'payment_methods.json', model: PaymentMethod as unknown as Model<unknown> },
  { name: 'recurringTemplates.json', model: RecurringTemplate as unknown as Model<unknown> },
  { name: 'budgets.json', model: Budget as unknown as Model<unknown> },
  { name: 'goals.json', model: Goal as unknown as Model<unknown> },
  {
    name: 'users.json',
    model: User as unknown as Model<unknown>,
    // Without it a restore would leave email users unable to sign in.
    hiddenFields: '+auth.passwordHash',
  },
  { name: 'workspaces.json', model: Workspace as unknown as Model<unknown> },
  { name: 'workspace_members.json', model: WorkspaceMember as unknown as Model<unknown> },
  { name: 'workspace_invitations.json', model: WorkspaceInvitation as unknown as Model<unknown> },
  { name: 'investment_purchases.json', model: InvestmentPurchase as unknown as Model<unknown> },
  { name: 'merchant_rules.json', model: MerchantRule as unknown as Model<unknown> },
  { name: 'attachment_files.json', model: AttachmentFile as unknown as Model<unknown> },
  { name: 'user_activity_events.json', model: UserActivityEvent as unknown as Model<unknown> },
  { name: 'analytics_events.json', model: AnalyticsEvent as unknown as Model<unknown> },
];

const cursorToJsonArrayStream = (source: Readable): Readable => {
  let isFirst = true;

  const transform = new Transform({
    writableObjectMode: true,
    readableObjectMode: false,
    transform(doc, _enc, callback) {
      try {
        const chunk = (isFirst ? '[' : ',') + JSON.stringify(doc);
        isFirst = false;
        callback(null, chunk);
      } catch (err) {
        callback(err as Error);
      }
    },
    flush(callback) {
      callback(null, isFirst ? '[]' : ']');
    },
  });

  // Forward cursor errors so archiver surfaces them as archive 'error' events,
  // including failures that happen after archive.finalize() has been called.
  source.on('error', err => transform.destroy(err));

  return source.pipe(transform);
};

export const buildBackupArchive = (): Archiver => {
  const archive = archiver('zip', { zlib: { level: 9 } });

  for (const { name, model, hiddenFields } of COLLECTIONS) {
    const cursor = model
      .find({})
      .select(hiddenFields ?? '')
      .lean()
      .cursor();
    archive.append(cursorToJsonArrayStream(cursor), { name });
  }

  void archive.finalize();

  return archive;
};
