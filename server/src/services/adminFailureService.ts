import { crashPageOf } from '@lyra/shared';
import { Types } from 'mongoose';

import * as analyticsEventRepository from '../repositories/analyticsEventRepository';
import { SubjectCountRow } from '../repositories/analyticsEventRepository';
import * as recurringTemplateRepository from '../repositories/recurringTemplateRepository';
import * as transactionRepository from '../repositories/transactionRepository';

const DAY_MS = 24 * 60 * 60 * 1000;
const REPORT_DAYS = 30;
const UNKNOWN_KEY = 'unknown';

export interface FailureCountRow {
  key: string;
  events: number;
  people: number;
}

export interface FirstTransactionDropOff {
  events: number;
  startedPeople: number;
  neverSavedPeople: number;
}

export interface FailureReport {
  days: number;
  importFailures: FailureCountRow[];
  firstTransaction: FirstTransactionDropOff;
  crashes: FailureCountRow[];
}

// Every number here covers only people who accepted tracking: nobody else creates these events.
export const getFailureReport = async (now: Date = new Date()): Promise<FailureReport> => {
  const since = new Date(now.getTime() - REPORT_DAYS * DAY_MS);
  const [importRows, startRows, crashRows] = await Promise.all([
    analyticsEventRepository.countBySubjectSince('import_failed', since),
    analyticsEventRepository.countBySubjectSince('first_transaction_started', since),
    analyticsEventRepository.countBySubjectSince('app_crashed', since),
  ]);

  return {
    days: REPORT_DAYS,
    importFailures: toCountRows(importRows, subject => subject ?? UNKNOWN_KEY),
    firstTransaction: await toFirstTransactionDropOff(startRows),
    crashes: toCountRows(crashRows, subject => (subject ? crashPageOf(subject) : UNKNOWN_KEY)),
  };
};

const toFirstTransactionDropOff = async (rows: SubjectCountRow[]): Promise<FirstTransactionDropOff> => {
  const starters = distinctUserIds(rows.flatMap(row => row.userIds));
  const savedSomething = await findUsersWhoSavedSomething(starters);

  return {
    events: sumEvents(rows),
    startedPeople: starters.length,
    neverSavedPeople: starters.filter(id => !savedSomething.has(String(id))).length,
  };
};

// An import is saved as transactions, so a transaction or a recurring rule both count as saved.
const findUsersWhoSavedSomething = async (userIds: Types.ObjectId[]): Promise<Set<string>> => {
  if (userIds.length === 0) {
    return new Set();
  }

  const [withTransactions, withRules] = await Promise.all([
    transactionRepository.findUserIdsWithAny(userIds),
    recurringTemplateRepository.findUserIdsWithAny(userIds),
  ]);

  return new Set([...withTransactions, ...withRules]);
};

const toCountRows = (
  rows: SubjectCountRow[],
  keyOf: (subject: string | null) => string
): FailureCountRow[] => {
  const groups = new Map<string, SubjectCountRow[]>();

  for (const row of rows) {
    const key = keyOf(row.subjectId);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  return [...groups.entries()]
    .map(([key, group]) => ({
      key,
      events: sumEvents(group),
      people: distinctUserIds(group.flatMap(row => row.userIds)).length,
    }))
    .sort((a, b) => b.events - a.events || a.key.localeCompare(b.key));
};

const sumEvents = (rows: SubjectCountRow[]): number => rows.reduce((total, row) => total + row.events, 0);

// Anonymized events (from deleted accounts) have no user id: they still count as events, not people.
const distinctUserIds = (ids: (Types.ObjectId | null)[]): Types.ObjectId[] => {
  const unique = new Map<string, Types.ObjectId>();

  for (const id of ids) {
    if (id) {
      unique.set(String(id), id);
    }
  }

  return [...unique.values()];
};
