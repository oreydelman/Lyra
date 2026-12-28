import { buildCodeEmail } from '../emails/codeEmail';
import { EmailLocale } from '../emails/types';
import { AuthCodePurpose } from '../models/AuthCode';
import { deliverEmail } from './emailDelivery';

export type { EmailLocale };

interface AuthCodeEmail {
  to: string;
  code: string;
  purpose: AuthCodePurpose;
  locale: EmailLocale;
}

export const sendAuthCodeEmail = async ({ to, code, purpose, locale }: AuthCodeEmail) => {
  const { delivered } = await deliverEmail(
    `code:${purpose}`,
    to,
    buildCodeEmail(purpose, code, locale)
  );

  return { delivered };
};
