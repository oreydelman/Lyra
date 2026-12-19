type PendingDeleteFlusher = () => Promise<void>;

const flushers = new Set<PendingDeleteFlusher>();

export const registerPendingDeleteFlusher = (flusher: PendingDeleteFlusher) => {
  flushers.add(flusher);

  return () => void flushers.delete(flusher);
};

// Switching household or logging out changes who the server thinks is deleting, so every waiting
// and in-flight delete must reach the server first.
export const flushPendingDeletes = async () => {
  await Promise.all([...flushers].map(flusher => flusher()));
};
