export type EmailLocale = 'he' | 'en';

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

export interface EmailNote {
  text: string;
  link?: { label: string; href: string };
}
