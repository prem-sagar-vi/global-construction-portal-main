
export type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "HALF_DAY"
  | "LEAVE"
  | "HOLIDAY"
  | "WEEK_OFF";

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  designation: string;
  department: string;
  siteId: string;
  siteName: string;
  date: string;
  status: AttendanceStatus;
  overtimeHours: number;
  remarks: string;
  source: "MOBILE" | "WEB" | "BIOMETRIC" | "IMPORT";
}

export interface AttendanceSite {
  id: string;
  name: string;
}
