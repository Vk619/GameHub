export type ExportDatePreset =
  | "all"
  | "today"
  | "yesterday"
  | "last7days"
  | "thisMonth"
  | "custom";

export interface ExportDateRange {
  startDate: string;
  endDate: string;
}

export interface ExportColumn<T> {
  header: string;
  value: (row: T) => string | number | boolean | null | undefined;
}

export interface ExportFileOptions {
  fileName: string;
}