import {
  SIGNUP_CHANNELS,
  SIGNUP_SOURCES,
  SIGNUP_STEPS,
  SignupChannel,
  SignupSource,
  SignupStep,
  SignupStepDTO,
} from '@lyra/shared';

import * as analyticsEventRepository from '../repositories/analyticsEventRepository';
import { SubjectCountRow } from '../repositories/analyticsEventRepository';
import * as recurringTemplateRepository from '../repositories/recurringTemplateRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import * as userRepository from '../repositories/userRepository';
import { isExcludedEmail } from '../utils/excludedEmails';
import { fromSignupSubject } from '../utils/signupSubject';

const DAY_MS = 24 * 60 * 60 * 1000;
const REPORT_DAYS = 30;

export interface NewAccountsFunnel {
  created: number;
  acceptedTerms: number;
  onboarded: number;
  savedFirstEntry: number;
}

export interface SignupReport {
  days: number;
  steps: { step: SignupStep; events: number }[];
  sources: { source: SignupSource; signedUp: number }[];
  channels: { channel: SignupChannel; signedUp: number }[];
  newAccounts: NewAccountsFunnel;
}

type StepCount = SignupStepDTO & { events: number };

export const getSignupReport = async (now: Date = new Date()): Promise<SignupReport> => {
  const since = new Date(now.getTime() - REPORT_DAYS * DAY_MS);
  const [rows, newAccounts] = await Promise.all([
    analyticsEventRepository.countBySubjectSince('signup_step', since),
    buildNewAccountsFunnel(since),
  ]);
  const counts = toStepCounts(rows);
  const signedUp = counts.filter(({ step }) => step === 'signed_up');

  return {
    days: REPORT_DAYS,
    steps: SIGNUP_STEPS.map(step => ({
      step,
      events: sumEvents(counts.filter(count => count.step === step)),
    })),
    sources: SIGNUP_SOURCES.map(source => ({
      source,
      signedUp: sumEvents(signedUp.filter(count => count.source === source)),
    })),
    channels: SIGNUP_CHANNELS.map(channel => ({
      channel,
      signedUp: sumEvents(signedUp.filter(count => count.channel === channel)),
    })),
    newAccounts,
  };
};

// Read from the accounts and not from events: a new user is asked about tracking only after
// onboarding, so the events of these first steps are never saved.
const buildNewAccountsFunnel = async (since: Date): Promise<NewAccountsFunnel> => {
  const created = await userRepository.findFirstStepsSince(since);
  const users = created.filter(({ email }) => !isExcludedEmail(email));
  const userIds = users.map(({ _id }) => _id);
  const [withTransaction, withRule] = await Promise.all([
    transactionRepository.findUserIdsWithAny(userIds),
    recurringTemplateRepository.findUserIdsWithAny(userIds),
  ]);

  return {
    created: users.length,
    acceptedTerms: users.filter(({ consent }) => consent?.termsAt).length,
    onboarded: users.filter(({ activity }) => activity?.onboarded).length,
    savedFirstEntry: new Set([...withTransaction, ...withRule]).size,
  };
};

const toStepCounts = (rows: SubjectCountRow[]): StepCount[] =>
  rows.map(({ subjectId, events }) => ({ ...fromSignupSubject(subjectId ?? ''), events }));

const sumEvents = (counts: StepCount[]) => counts.reduce((sum, { events }) => sum + events, 0);
