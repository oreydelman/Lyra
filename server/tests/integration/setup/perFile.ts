import mongoose from 'mongoose';
import { afterAll, beforeAll, vi } from 'vitest';

import Account from '../../../src/models/Account';
import Budget from '../../../src/models/Budget';
import Category from '../../../src/models/Category';
import PaymentMethod from '../../../src/models/PaymentMethod';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import Workspace from '../../../src/models/Workspace';
import WorkspaceMember from '../../../src/models/WorkspaceMember';

vi.mock('../../../src/services/emailService', () => ({
  sendWorkspaceInvitation: vi.fn(async () => ({ delivered: true })),
  sendWorkspaceRemovalNotification: vi.fn(async () => undefined),
}));

vi.mock('../../../src/services/analyticsService', async importOriginal => ({
  ...(await importOriginal<object>()),
  track: vi.fn(async () => undefined),
}));

vi.mock('../../../src/repositories/r2Store', () => import('../helpers/fakeR2Store'));

// One database per test file keeps files independent when they run in parallel.
beforeAll(async () => {
  const dbName = `lyra-test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await mongoose.connect(process.env.TEST_MONGO_URI!, { dbName });
  // Not syncIndexes(): UserActivityEvent declares one index twice with conflicting TTL options.
  await Promise.all(
    [Account, Budget, Category, PaymentMethod, RecurringTemplate, Transaction, Workspace, WorkspaceMember].map(
      model => model.init()
    )
  );
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
