import mongoose, { ClientSession } from 'mongoose';

// Everything or nothing. The driver runs `work` again when another write gets in the way, so it
// must not touch anything outside the session.
export const runInTransaction = async <Result>(
  work: (session: ClientSession) => Promise<Result>
): Promise<Result> => {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(() => work(session));
  } finally {
    await session.endSession();
  }
};
