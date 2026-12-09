import { apiClient } from "@/lib/api-client";
import type { PayrollRecord } from "../types";

function normalizeList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.data)) return record.data as T[];
    if (Array.isArray(record.items)) return record.items as T[];
  }

  return [];
}

export async function getPayrollRecords(): Promise<PayrollRecord[]> {
  const response = await apiClient.get("/payroll");
  return normalizeList<PayrollRecord>(response.data);
}
