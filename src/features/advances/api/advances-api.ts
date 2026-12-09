import { apiClient } from "@/lib/api-client";
import type { AdvanceRecord } from "../types";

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

export async function getAdvanceRecords(): Promise<AdvanceRecord[]> {
  const response = await apiClient.get("/advances");
  return normalizeList<AdvanceRecord>(response.data);
}
