import { ExistingAccountDto, SignedInDto } from '@/api/passwordAuth';

export type EmailFlowStep = 'signin' | 'signup' | 'verify' | 'existing' | 'forgot' | 'reset';

export const EMAIL_FLOW_STEPS: EmailFlowStep[] = [
  'signin',
  'signup',
  'verify',
  'existing',
  'forgot',
  'reset',
];

// Kept in memory only, never in storage: a reload starts the flow again.
export interface EmailFlowState {
  email: string;
  name: string;
  password: string;
  code: string;
  resendAt: number | null;
  existingAccount: ExistingAccountDto | null;
}

export interface EmailFlowActions {
  state: EmailFlowState;
  update: (patch: Partial<EmailFlowState>) => void;
  goTo: (step: EmailFlowStep) => void;
  exitToStart: () => void;
  finishSignIn: (session: SignedInDto) => void;
}

export const EMPTY_FLOW_STATE: EmailFlowState = {
  email: '',
  name: '',
  password: '',
  code: '',
  resendAt: null,
  existingAccount: null,
};
