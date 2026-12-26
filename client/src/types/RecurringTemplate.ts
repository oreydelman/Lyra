export interface RecurringTemplateDto {
  _id: string;
  kind?: string;
  isActive: boolean;
  endDate?: string | null;
  installmentCount?: number;
  // When a change to "this and future" payments moved the rest of the series to a separate one.
  continuedFrom?: string | null;
}
