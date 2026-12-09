export type SettingsSection = "ORGANIZATION" | "ATTENDANCE" | "NOTIFICATIONS";

export interface PortalSettings {
  companyName: string;
  contractorName: string;
  contactPerson: string;
  mobile: string;
  email: string;
  address: string;
  defaultShiftHours: number;
  attendanceCutoff: string;
  requireCorrectionReason: boolean;
  attendanceReviewAlerts: boolean;
  documentExpiryAlerts: boolean;
  payrollReviewAlerts: boolean;
}
