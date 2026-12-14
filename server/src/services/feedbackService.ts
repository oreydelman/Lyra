import { ApiError } from '../errors/ApiError';
import * as dailyActivityRepository from '../repositories/dailyActivityRepository';
import * as feedbackRepository from '../repositories/feedbackRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import * as userRepository from '../repositories/userRepository';
import { SubmitFeedbackBody } from '../schemas/feedbackSchemas';
import * as emailService from './emailService';

// Users activated before this date who already have ≥3 transactions are silently
// marked seen on first eligibility check, so the popup never appears retroactively.
const DEPLOY_DATE = new Date('2026-05-26T00:00:00.000Z');

export const submit = async (feedback: SubmitFeedbackBody, userId: string) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  await feedbackRepository.insert({
    type: feedback.type,
    message: feedback.message,
    userId,
    variant: feedback.variant,
    route: feedback.metadata.route,
  });

  await emailService.sendFeedback({ ...feedback, email: user.email, userId });
};

export const getSurveyEligibility = async (userId: string): Promise<{ shouldShow: boolean }> => {
  const user = await userRepository.findById(userId);

  if (!user || !!user.seen?.feedbackSurveyAt) {
    return { shouldShow: false };
  }

  const txCount = await transactionRepository.countByUser(userId);
  const isPreDeployUser = user.createdAt && user.createdAt < DEPLOY_DATE;

  if (isPreDeployUser && txCount >= 3) {
    await userRepository.markFeedbackSurveySeen(userId);
    return { shouldShow: false };
  }

  if (txCount >= 3) {
    return { shouldShow: true };
  }

  const activeDays = await dailyActivityRepository.countByUser(userId);

  if (activeDays >= 2) {
    return { shouldShow: true };
  }

  return { shouldShow: false };
};

export const markSurveySeen = async (userId: string): Promise<void> => {
  await userRepository.markFeedbackSurveySeen(userId);
};
