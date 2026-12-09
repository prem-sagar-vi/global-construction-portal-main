import { apiClient } from "@/lib/api-client";
import type { AttendanceRecord } from "../types";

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

export async function getAttendanceRecords(): Promise<AttendanceRecord[]> {
  const response = await apiClient.get("/attendance");
  return normalizeList<AttendanceRecord>(response.data);
}
