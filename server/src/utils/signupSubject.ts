import { SignupStepDTO } from '@lyra/shared';

const SEPARATOR = ':';

export const toSignupSubject = ({ step, source, channel }: SignupStepDTO): string =>
  [step, source, channel].join(SEPARATOR);

export const fromSignupSubject = (subjectId: string): SignupStepDTO => {
  const [step, source, channel] = subjectId.split(SEPARATOR);

  return { step, source, channel } as SignupStepDTO;
};
