import { ReactNode } from 'react';

export interface HealthTile {
  label: string;
  value: ReactNode;
  description: string;
  danger?: boolean;
}
