import {
  emailCodeSchema,
  emailOnlySchema,
  passwordLoginSchema,
  passwordResetSchema,
  setPasswordSchema,
  signupLinkSchema,
  signupStartSchema,
} from '@lyra/shared';
import express from 'express';

import { acceptTerms, devLogin, googleLogin, me } from '../controllers/authController';
import {
  linkSignupPassword,
  loginWithPassword,
  requestPasswordReset,
  requestSetPasswordCode,
  resetPassword,
  setPassword,
  startSignup,
  verifySignup,
} from '../controllers/passwordAuthController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validateSensitiveBody } from '../middlewares/validate';

const isDevAuthBypassEnabled = process.env.DEV_AUTH_BYPASS === 'true';

// Dev login issues a token with no credentials; crash on boot rather than ever serve it in production.
if (isDevAuthBypassEnabled && process.env.NODE_ENV === 'production') {
  throw new Error('DEV_AUTH_BYPASS must not be enabled when NODE_ENV is production');
}

const router = express.Router();
router.post('/google-login', googleLogin);

if (isDevAuthBypassEnabled) {
  router.post('/dev-login', devLogin);
}

router.post('/signup', validateSensitiveBody(signupStartSchema), startSignup);
router.post('/signup/verify', validateSensitiveBody(emailCodeSchema), verifySignup);
router.post('/signup/link', validateSensitiveBody(signupLinkSchema), linkSignupPassword);
router.post('/login', validateSensitiveBody(passwordLoginSchema), loginWithPassword);
router.post('/password/forgot', validateSensitiveBody(emailOnlySchema), requestPasswordReset);
router.post('/password/reset', validateSensitiveBody(passwordResetSchema), resetPassword);
router.post('/password/set/code', authMiddleware, requestSetPasswordCode);
router.post('/password/set', authMiddleware, validateSensitiveBody(setPasswordSchema), setPassword);

router.get('/me', authMiddleware, me);
router.post('/accept-terms', authMiddleware, acceptTerms);

export default router;
