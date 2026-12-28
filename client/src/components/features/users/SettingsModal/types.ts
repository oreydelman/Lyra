import { ReactNode } from 'react';

export interface PickerOption {
  value: string;
  label: string;
  adornment?: ReactNode;
}

export type SettingsTabKey = 'general' | 'sharedHousehold' | 'applePay' | 'connectedApps';

export type SettingsDestination = SettingsTabKey | 'password';
