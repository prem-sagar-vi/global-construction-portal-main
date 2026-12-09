export type ReportType = "ATTENDANCE" | "PAYROLL" | "ADVANCES" | "STATUTORY";

export interface ReportSummary {
  label: string;
  value: string;
}

export interface ReportData {
  title: string;
  description: string;
  columns: string[];
  rows: { id: string; values: string[] }[];
  summaries: ReportSummary[];
  note: string;
}
