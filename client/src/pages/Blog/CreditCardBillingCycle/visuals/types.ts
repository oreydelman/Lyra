export interface RuleTile {
  salary: string;
  chargeDay: string;
  note?: string;
}

export interface TimelineMarker {
  position: number;
  day: string;
  label: string;
  kind: 'salary' | 'charge';
}

export interface TimelineZone {
  from: number;
  to: number;
  label: string;
  tone: 'good' | 'risk' | 'neutral';
}

export interface TimelineContent {
  title: string;
  markers: TimelineMarker[];
  zone?: TimelineZone;
}

export interface CompanyRow {
  name: string;
  detail: string;
  days?: string[];
}

export interface BalanceStep {
  date: string;
  label: string;
  amount: number;
  callout?: string;
}
