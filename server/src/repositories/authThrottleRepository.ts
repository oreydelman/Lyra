import AuthThrottle from '../models/AuthThrottle';

export const findThrottles = (keys: string[]) =>
  AuthThrottle.find({ key: { $in: keys } }).lean<
    { key: string; count: number; blockedUntil?: Date | null }[]
  >();

export const incrementThrottle = (key: string, expiresAt: Date) =>
  AuthThrottle.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $set: { expiresAt } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean<{ key: string; count: number }>();

export const setThrottleBlock = (key: string, blockedUntil: Date, expiresAt: Date) =>
  AuthThrottle.updateOne({ key }, { $set: { blockedUntil, expiresAt } });

export const clearThrottles = (keys: string[]) => AuthThrottle.deleteMany({ key: { $in: keys } });
