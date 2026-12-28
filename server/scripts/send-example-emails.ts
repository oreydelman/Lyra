// Sends every user email with made-up data, to check them in real email apps.
//   npm run email:examples -- you@example.com
//   npm run email:examples -- --out <folder>   writes the files and sends nothing
import dotenv from 'dotenv';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

import { buildCodeEmail } from '../src/emails/codeEmail';
import { buildInvitationEmail } from '../src/emails/invitationEmail';
import { EmailContent } from '../src/emails/types';
import { deliverEmail } from '../src/services/emailDelivery';

if (process.env.ENV_FILE) {
  dotenv.config({ path: process.env.ENV_FILE });
}
dotenv.config({ path: '.env' });

const examples: Record<string, EmailContent> = {
  'set-password-he': buildCodeEmail('set_password', '226527', 'he'),
  'sign-up-he': buildCodeEmail('signup', '481936', 'he'),
  'forgot-password-he': buildCodeEmail('reset', '730254', 'he'),
  'set-password-en': buildCodeEmail('set_password', '226527', 'en'),
  'sign-up-en': buildCodeEmail('signup', '481936', 'en'),
  'forgot-password-en': buildCodeEmail('reset', '730254', 'en'),
  'invitation-he': buildInvitationEmail({
    inviterName: 'דנה',
    workspaceName: 'הבית של דנה ויואב',
    link: 'https://lyra-il.com/invitations/example',
  }),
};

const writeExamples = (folder: string) => {
  mkdirSync(folder, { recursive: true });

  Object.entries(examples).forEach(([name, { html, text, subject }]) => {
    writeFileSync(join(folder, `${name}.html`), html);
    writeFileSync(join(folder, `${name}.txt`), `${subject}\n\n${text}\n`);
  });
};

const sendExamples = async (to: string) => {
  for (const [name, content] of Object.entries(examples)) {
    const { delivered, reason } = await deliverEmail(`example:${name}`, to, content);
    console.log(`${name}: ${delivered ? 'sent' : `not sent (${reason})`}`);
    // Resend accepts only a couple of requests a second.
    await new Promise(resolve => setTimeout(resolve, 700));
  }
};

const run = async () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Example emails are not available in production');
  }

  const [target, folder] = process.argv.slice(2);

  if (target === '--out' && folder) {
    writeExamples(folder);

    return;
  }

  if (!target?.includes('@')) {
    throw new Error('Usage: npm run email:examples -- you@example.com');
  }

  await sendExamples(target);
};

run().catch(err => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
