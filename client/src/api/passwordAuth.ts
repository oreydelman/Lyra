import {
  EmailCodeDto,
  PasswordLoginDto,
  PasswordResetDto,
  SetPasswordDto,
  SignupLinkDto,
  SignupStartDto,
} from '@lyra/shared';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import i18n from '@/i18n';
import { UserDto } from '@/types/User';

export interface CodeSentDto {
  status: 'code_sent' | 'code_sent_if_exists';
  expiresInSeconds: number;
  resendInSeconds: number;
}

export interface SignedInDto {
  status: 'signed_in';
  token: string;
  user: UserDto;
  showTerms: boolean;
}

export interface ExistingAccountDto {
  status: 'existing_account';
  hasGoogle: boolean;
  hasPassword: boolean;
}

export type VerifySignupResult = SignedInDto | ExistingAccountDto;
export type LinkSignupResult = SignedInDto | { status: 'declined' };

// Tells the server which language to write the code email in. Sent only here: a server that doesn't
// allow this header yet would make the browser block every request that carries it.
const getLocaleHeader = () => ({ 'X-App-Locale': i18n.language === 'en' ? 'en' : 'he' });

const postData = async <T>(url: string, body: object) => {
  const { data } = await api.post<{ success: boolean; data: T }>(url, body, {
    headers: getLocaleHeader(),
  });

  return data.data;
};

export const startSignup = (dto: SignupStartDto) =>
  postData<CodeSentDto>(API_ROUTES.AUTH.SIGNUP, dto);

export const verifySignup = (dto: EmailCodeDto) =>
  postData<VerifySignupResult>(API_ROUTES.AUTH.SIGNUP_VERIFY, dto);

export const linkSignupPassword = (dto: SignupLinkDto) =>
  postData<LinkSignupResult>(API_ROUTES.AUTH.SIGNUP_LINK, dto);

export const loginWithPassword = (dto: PasswordLoginDto) =>
  postData<SignedInDto>(API_ROUTES.AUTH.PASSWORD_LOGIN, dto);

export const requestPasswordReset = (email: string) =>
  postData<CodeSentDto>(API_ROUTES.AUTH.PASSWORD_FORGOT, { email });

export const resetPassword = (dto: PasswordResetDto) =>
  postData<SignedInDto>(API_ROUTES.AUTH.PASSWORD_RESET, dto);

export const setPassword = (dto: SetPasswordDto) =>
  postData<{ user: UserDto }>(API_ROUTES.AUTH.PASSWORD_SET, dto);

export const requestSetPasswordCode = () =>
  postData<CodeSentDto>(API_ROUTES.AUTH.PASSWORD_SET_CODE, {});
