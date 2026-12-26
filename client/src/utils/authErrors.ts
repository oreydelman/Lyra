import { isAxiosError } from 'axios';

export interface AuthErrorInfo {
  code: string;
  retryAfterSeconds?: number;
  attemptsLeft?: number;
  fields: { field: string; rule: string }[];
}

interface ErrorBody {
  error?: string;
  details?: {
    retryAfterSeconds?: number;
    attemptsLeft?: number;
    fields?: { field: string; rule: string }[];
  };
}

export const readAuthError = (error: unknown): AuthErrorInfo => {
  if (!isAxiosError(error) || !error.response) {
    return { code: 'NETWORK', fields: [] };
  }

  const body = (error.response.data ?? {}) as ErrorBody;

  return {
    code: body.error ?? 'GENERIC',
    retryAfterSeconds: body.details?.retryAfterSeconds,
    attemptsLeft: body.details?.attemptsLeft,
    fields: body.details?.fields ?? [],
  };
};

export const formatWait = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return `${minutes}:${String(rest).padStart(2, '0')}`;
};
