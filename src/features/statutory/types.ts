export type StatutoryRecordStatus = "ACTIVE" | "INACTIVE";

export interface StatutoryRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  siteName: string;
  uanNumber: string;
  pfNumber: string;
  esicNumber: string;
  pfApplicable: boolean;
  esicApplicable: boolean;
  status: StatutoryRecordStatus;
}
