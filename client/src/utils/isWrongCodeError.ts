import { AuthErrorInfo } from './authErrors';

export const isWrongCodeError = (error: AuthErrorInfo | null) =>
  error?.code === 'INVALID_CODE' || error?.code === 'TOO_MANY_ATTEMPTS';
