import { ApiError } from '../errors/ApiError';
import type { IRecurringTemplate } from '../models/RecurringTemplate';
import * as categoryRepository from '../repositories/categoryRepository';
import * as purchaseRepository from '../repositories/investmentPurchaseRepository';
import * as paymentMethodRepository from '../repositories/paymentMethodRepository';
import * as workspaceRepository from '../repositories/workspaceRepository';
import * as attachmentService from '../services/attachmentService';
import { findAccountsWithoutSaving } from '../services/balanceService';
import * as goalService from '../services/goalService';
import {
  createInvestmentService,
  marketDataGateway,
} from '../services/investments/investmentService';
import * as categoryDirectory from '../services/mcp/categoryChanges/categoryDirectory';
import { findNextOccurrence } from '../services/recurring/buildFixedExpenses';
import { getInstallment } from '../services/recurring/installments';
import * as recurringTemplateService from '../services/recurringTemplateService';
import * as sharedWorkspaceService from '../services/sharedWorkspaceService';
import * as categoryTrendsService from '../services/transactions/categoryTrendsService';
import * as transactionService from '../services/transactions/transactionService';

// The only door from MCP tools into the data layer. Everything exported here reads; tools are
// lint-blocked from importing services, repositories or models directly (see .eslintrc.json).

const rejectWrite = async (): Promise<never> => {
  throw ApiError.forbidden('MCP access is read-only');
};

const readOnlyInvestments = createInvestmentService({
  purchases: {
    findAllByUser: purchaseRepository.findAllByUser,
    findOneByUser: purchaseRepository.findOneByUser,
    insert: rejectWrite,
    updateOneByUser: rejectWrite,
    deleteOneByUser: rejectWrite,
  },
  market: marketDataGateway,
  now: () => new Date(),
});

export const findWorkspace = async (workspaceId: string) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw ApiError.notFound('Workspace not found');
  }

  return workspace;
};

export const loadReferenceData = async (workspaceId: string) => {
  const [accounts, categories, paymentMethods] = await Promise.all([
    findAccountsWithoutSaving(workspaceId),
    categoryRepository.findMany(workspaceId),
    paymentMethodRepository.findMany(workspaceId),
  ]);

  return { accounts, categories, paymentMethods };
};

export const listCategoryEntries = async (workspaceId: string) =>
  categoryDirectory.listCategoryEntries(await categoryRepository.findMany(workspaceId));

export const findMembers = async (workspaceId: string) => {
  const members = await sharedWorkspaceService.listMembers(workspaceId);

  return members.map(({ userId, name, role }) => ({ userId, name, role }));
};

export const findNextPayment = (template: IRecurringTemplate, today: Date) => {
  const date = findNextOccurrence(template, today);

  return {
    date,
    installment: date ? getInstallment(template, date.toISOString().slice(0, 7)) : undefined,
  };
};

export const openAttachment = attachmentService.openAttachment;
export { toReadableFile } from '../services/attachments/readableFile';
export const findTransactions = transactionService.findAll;
export const getMonthSummary = transactionService.getTransactionSummary;
export const getCashflowCalendar = transactionService.getTransactionCalendar;
export const getCategoryTrends = categoryTrendsService.getCategoryTrends;
export const listRecurringTemplates = recurringTemplateService.getByWorkspace;
export const listGoals = goalService.findAll;
export const getGoalProjection = goalService.getGoalProjection;
export const getInvestmentSummary = readOnlyInvestments.getSummary;
export const getInvestmentHistory = readOnlyInvestments.getHistory;
export const listInvestmentPurchases = readOnlyInvestments.listPurchases;
