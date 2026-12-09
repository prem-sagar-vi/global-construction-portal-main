
export type PayrollStatus =
  | "DRAFT"
  | "CALCULATED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "FINALIZED"
  | "CANCELLED";

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  designation: string;
  department: string;
  siteId: string;
  siteName: string;
  month: string;

  totalDays: number;
  paidDays: number;
  rate: number;
  minimumWagePerDay: number;

  overtimeHours: number;
  overtimeRate: number;
  holidayExtra: number;

  epfDeduction: number;
  esicDeduction: number;
  advance: number;
  otherDeduction: number;

  status: PayrollStatus;
}

export interface PayrollRun {
  id: string;
  month: string;
  siteId: string;
  siteName: string;
  employeeCount: number;
  status: PayrollStatus;
}
