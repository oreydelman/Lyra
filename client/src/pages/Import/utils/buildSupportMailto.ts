interface SupportMail {
  email: string;
  subject: string;
  body: string;
}

export const buildSupportMailto = ({ email, subject, body }: SupportMail): string => {
  const bodyWithMailLineBreaks = body.replace(/\n/g, '\r\n');

  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyWithMailLineBreaks)}`;
};
