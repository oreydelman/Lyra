export type SettingsTabKey =
  | 'general'
  | 'sharedHousehold'
  | 'applePay'
  | 'googlePay'
  | 'connectedApps';

export type SettingsDestination = SettingsTabKey | 'password';
