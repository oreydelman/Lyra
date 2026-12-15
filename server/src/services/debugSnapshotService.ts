import { ApiError } from '../errors/ApiError';
import * as debugSnapshotRepository from '../repositories/debugSnapshotRepository';

const MAX_LISTED_SNAPSHOTS = 20;

export const listSnapshots = (userId: string) =>
  debugSnapshotRepository.findManyByUser(userId, MAX_LISTED_SNAPSHOTS);

export const deleteSnapshot = async (id: string, userId: string) => {
  const deleted = await debugSnapshotRepository.removeById(id, userId);

  if (!deleted) {
    throw ApiError.notFound('Snapshot not found');
  }
};
