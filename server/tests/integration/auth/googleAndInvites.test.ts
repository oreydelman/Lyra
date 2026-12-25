import { beforeEach, describe, expect, it, vi } from 'vitest';

import AuthAuditEvent from '../../../src/models/AuthAuditEvent';
import User from '../../../src/models/User';
import WorkspaceMember from '../../../src/models/WorkspaceMember';
import { anonymous, asUser } from '../helpers/api';
import {
  authMailbox,
  freshIp,
  googleLogin,
  postAuth,
  signUpFully,
  uniqueEmail,
  userWithHash,
} from '../helpers/auth';
import { createUser } from '../helpers/factories';

vi.mock('../../../src/services/authEmailService', async () => {
  const { fakeSendAuthCodeEmail } = await import('../helpers/authFakes');

  return { sendAuthCodeEmail: fakeSendAuthCodeEmail };
});

vi.mock('google-auth-library', async () => {
  const { fakeVerifyIdToken } = await import('../helpers/authFakes');

  return {
    OAuth2Client: class {
      verifyIdToken = fakeVerifyIdToken;
    },
  };
});

const PASSWORD = 'correct horse 42';

beforeEach(() => {
  authMailbox.clear();
});

describe('Google sign-in and email_verified', () => {
  it('creates a new Google user once, with a personal workspace', async () => {
    const email = uniqueEmail();

    const first = await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const second = await googleLogin({ sub: `g-${email}`, email, email_verified: true });

    expect(first.status).toBe(200);
    expect(second.body.user._id).toBe(first.body.user._id);
    expect(await User.countDocuments({ email })).toBe(1);
    expect(await WorkspaceMember.countDocuments({ userId: first.body.user._id })).toBe(1);
  });

  it('finds a returning Google user by Google id, whatever Google says about the email', async () => {
    const email = uniqueEmail();
    const first = await googleLogin({ sub: `g-${email}`, email, email_verified: true });

    const returning = await googleLogin({ sub: `g-${email}`, email, email_verified: false });

    expect(returning.status).toBe(200);
    expect(returning.body.user._id).toBe(first.body.user._id);
  });

  it('links a verified Google login to an existing email and password user, keeping the password', async () => {
    const email = uniqueEmail();
    const created = await signUpFully(email, PASSWORD);

    const google = await googleLogin({
      sub: `g-${email}`,
      email: email.toUpperCase(),
      email_verified: true,
    });

    expect(google.status).toBe(200);
    expect(google.body.user._id).toBe(created.body.data.user._id);
    expect(google.body.user.providers).toEqual([{ provider: 'google', providerId: `g-${email}` }]);
    expect((await postAuth('/login', { email, password: PASSWORD }, freshIp())).status).toBe(200);
  });

  it('refuses to merge when Google does not vouch for the email, and records why', async () => {
    const email = uniqueEmail();
    const created = await signUpFully(email, PASSWORD);

    const google = await googleLogin({ sub: `evil-${email}`, email, email_verified: false });

    expect(google.status).toBe(409);
    expect(google.body.error).toBe('GOOGLE_EMAIL_NOT_VERIFIED');
    expect((await User.findOne({ email }).lean())!.providers).toEqual([]);
    expect(await User.countDocuments({ email })).toBe(1);
    await vi.waitFor(async () =>
      expect(
        await AuthAuditEvent.countDocuments({
          type: 'google_link_refused_unverified',
          userId: created.body.data.user._id,
        })
      ).toBe(1)
    );
  });

  it('still lets a new Google user with an unverified email sign up, as before', async () => {
    const email = uniqueEmail();

    const google = await googleLogin({ sub: `g-${email}`, email, email_verified: false });

    expect(google.status).toBe(200);
    expect(await User.countDocuments({ email })).toBe(1);
  });

  it('leaves exactly one user when two Google sign-ins for a new email arrive at once', async () => {
    const email = uniqueEmail();

    const both = await Promise.all([
      googleLogin({ sub: `g-${email}`, email, email_verified: true }),
      googleLogin({ sub: `g-${email}`, email, email_verified: true }),
    ]);

    expect(await User.countDocuments({ email })).toBe(1);
    expect(both.filter(r => r.status === 200).length).toBeGreaterThanOrEqual(1);
  });
});

describe('household invitations with email accounts', () => {
  const createSharedWorkspace = async (ownerId: string) =>
    (await asUser(ownerId).post('/api/workspaces', { name: 'Home' })).body.data._id as string;

  const invite = async (ownerId: string, workspaceId: string, invitedEmail: string) =>
    (await asUser(ownerId).post(`/api/workspaces/${workspaceId}/invitations`, { invitedEmail }))
      .body.data.token as string;

  it('lets an invited person sign up by email and accept the invitation', async () => {
    const owner = await createUser();
    const workspaceId = await createSharedWorkspace(owner.id);
    const invitedEmail = uniqueEmail('invited');
    const token = await invite(owner.id, workspaceId, invitedEmail);

    const signup = await signUpFully(invitedEmail.toUpperCase(), PASSWORD);
    const auth = `Bearer ${signup.body.data.token}`;

    const accept = await anonymous()
      .post(`/api/invitations/${token}/accept`)
      .set('Authorization', auth)
      .send({});

    expect(accept.status).toBe(200);
    expect(
      await WorkspaceMember.countDocuments({ workspaceId, userId: signup.body.data.user._id })
    ).toBe(1);
  });

  it('keeps an attacker who never got the code out of the household', async () => {
    const owner = await createUser();
    const workspaceId = await createSharedWorkspace(owner.id);
    const invitedEmail = uniqueEmail('invited');
    const token = await invite(owner.id, workspaceId, invitedEmail);

    await postAuth(
      '/signup',
      { email: invitedEmail, name: 'Attacker', password: 'attacker pass 1' },
      freshIp()
    );
    const attacker = await signUpFully(uniqueEmail('attacker'), 'attacker pass 1');

    const accept = await anonymous()
      .post(`/api/invitations/${token}/accept`)
      .set('Authorization', `Bearer ${attacker.body.data.token}`)
      .send({});

    expect(accept.status).toBe(403);
    expect(await User.countDocuments({ email: invitedEmail })).toBe(0);
  });

  it('lets an invited Google user add a password and keep the household', async () => {
    const owner = await createUser();
    const workspaceId = await createSharedWorkspace(owner.id);
    const email = uniqueEmail('invited');
    const google = await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const token = await invite(owner.id, workspaceId, email);
    await anonymous()
      .post(`/api/invitations/${token}/accept`)
      .set('Authorization', `Bearer ${google.body.token}`)
      .send({});

    await anonymous()
      .post('/api/auth/password/set')
      .set('Authorization', `Bearer ${google.body.token}`)
      .send({ password: PASSWORD });
    const login = await postAuth('/login', { email, password: PASSWORD }, freshIp());

    expect(login.body.data.user._id).toBe(google.body.user._id);
    expect(
      await WorkspaceMember.countDocuments({ workspaceId, userId: google.body.user._id })
    ).toBe(1);
    expect((await userWithHash(email))!.providers).toHaveLength(1);
  });
});
