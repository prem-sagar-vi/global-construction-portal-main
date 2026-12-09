export type AdvanceStatus =
  | "REQUESTED"
  | "APPROVED"
  | "DISBURSED"
  | "REJECTED";

export interface AdvanceRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  siteId: string;
  siteName: string;
  requestDate: string;
  requestedAmount: number;
  approvedAmount: number;
  purpose: string;
  status: AdvanceStatus;
  monthlyRecovery: number;
  recoveredAmount: number;
  disbursedDate?: string;
  paymentReference?: string;
}
