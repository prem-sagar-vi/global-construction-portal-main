import { apiClient } from "@/lib/api-client";

export interface DashboardData {
  asOf: string;
  contractorName: string;
  summary: {
    totalEmployees: number;
    presentToday: number;
    absentToday: number;
  };
  attendanceSummary: {
    present: number;
    absent: number;
    halfDay: number;
    leave: number;
  };
  workforceBySite: Array<{
    siteId: string;
    siteName: string;
    employeeCount: number;
  }>;
  pendingActions: {
    attendanceCorrections: number;
    advanceRequests: number;
    documentsPending: number;
  };
  payrollStatus: {
    month: string;
    status: string;
    amount: number;
    runId: string | null;
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  const response = await apiClient.get<DashboardData>("/admin/dashboard");
  return response.data;
}