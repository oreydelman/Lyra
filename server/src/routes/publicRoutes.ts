import { Router } from 'express';

import { authLimiter } from '../config/rateLimiters';
import authRoutes from './authRoutes';
import cronRoutes from './cronRoutes';
import publicInvitationRoutes from './publicInvitationRoutes';
import publicSignupRoutes from './publicSignupRoutes';
import publicYearWrapRoutes from './publicYearWrapRoutes';
import shortcutRoutes from './shortcutRoutes';

const publicRoutes = Router();

publicRoutes.use('/auth', authLimiter, authRoutes);
publicRoutes.use('/cron', cronRoutes);
// Also mounted in protectedRoutes: this one serves the unauthenticated invite-link lookup.
publicRoutes.use('/invitations', publicInvitationRoutes);
publicRoutes.use('/shortcut', shortcutRoutes);
publicRoutes.use('/public/signup', publicSignupRoutes);
publicRoutes.use('/public/year-wrap', publicYearWrapRoutes);

export default publicRoutes;
