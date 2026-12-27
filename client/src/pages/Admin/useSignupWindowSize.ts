import { useIsSmallScreen } from '@oreydelman/myui/hooks';

const PHONE_DAY_COUNT = 7;
const COMPUTER_DAY_COUNT = 14;

export const useSignupWindowSize = () =>
  useIsSmallScreen() ? PHONE_DAY_COUNT : COMPUTER_DAY_COUNT;
