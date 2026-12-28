import { UserRole } from '@lyra/shared';

export interface UserDto {
  _id: string;
  email: string;
  name: string;
  picture?: string;
  role: UserRole;
  isPremium?: boolean;
  premiumGrantedAt?: string | null;
  premiumGiftSeenAt?: string | null;
  acceptedTermsAt?: string;
  consentVersion?: string;
  displayCurrency?: string;
  hasCompletedOnboarding?: boolean;
  hasPassword?: boolean;
  providers?: { provider: string; providerId: string }[];
  analyticsConsent?: 'pending' | 'accepted' | 'rejected';
  analyticsConsentUpdatedAt?: string | null;
  activeWorkspaceId?: string;
}
