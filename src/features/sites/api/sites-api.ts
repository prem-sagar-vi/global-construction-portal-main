import { apiClient } from "@/lib/api-client";
import type { AuthUser } from "@/features/auth/types/auth-user";
import type { SiteRecord, SiteRequest, SiteStatus } from "../types";

type ApiRecord = Record<string, unknown>;

export interface SiteClientOption {
  id: string;
  name: string;
}

function isApiRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractRecords(payload: unknown, label: string): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (isApiRecord(payload)) {
    for (const key of ["data", "items", "content"]) {
      if (Array.isArray(payload[key])) return payload[key];
    }
  }
  throw new Error(`${label} response was not a list.`);
}

function firstText(record: ApiRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return null;
}

function readRequiredText(record: ApiRecord, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Site response is missing ${key}.`);
  }
  return value;
}

function readOptionalText(record: ApiRecord, key: string): string | null {
  const value = record[key];
  if (value === null || value === undefined) return null;
  if (typeof value === "string") return value;
  throw new Error(`Site response has an invalid ${key}.`);
}

function readDate(value: unknown, key: string): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string") return value;

  if (
    Array.isArray(value) &&
    value.length >= 3 &&
    value.slice(0, 3).every((part) => typeof part === "number")
  ) {
    const [year, month, day, hour, minute, second] = value as number[];
    const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (hour === undefined) return date;
    return `${date}T${String(hour).padStart(2, "0")}:${String(minute ?? 0).padStart(2, "0")}:${String(second ?? 0).padStart(2, "0")}`;
  }

  throw new Error(`Site response has an invalid ${key}.`);
}

function parseSite(value: unknown): SiteRecord {
  if (!isApiRecord(value)) {
    throw new Error("Site response contains an invalid record.");
  }

  const statusValue = readRequiredText(value, "status")
    .trim()
    .replace(/[\s-]+/g, "_")
    .toUpperCase();
  const statuses: SiteStatus[] = ["ACTIVE", "COMPLETED", "SUSPENDED", "ON_HOLD"];
  const status = statuses.find((item) => item === statusValue);
  if (!status) {
    throw new Error(`Site response contains an unsupported status: ${statusValue}.`);
  }

  return {
    siteId: readRequiredText(value, "siteId"),
    companyId: readRequiredText(value, "companyId"),
    clientId: readRequiredText(value, "clientId"),
    siteCode: readRequiredText(value, "siteCode"),
    siteName: readRequiredText(value, "siteName"),
    location: readOptionalText(value, "location"),
    address: readOptionalText(value, "address"),
    city: readOptionalText(value, "city"),
    state: readOptionalText(value, "state"),
    pincode: readOptionalText(value, "pincode"),
    contractStartDate: readDate(value.contractStartDate, "contractStartDate"),
    contractEndDate: readDate(value.contractEndDate, "contractEndDate"),
    status,
    createdAt: readDate(value.createdAt, "createdAt"),
    updatedAt: readDate(value.updatedAt, "updatedAt"),
  };
}

export async function getSites(): Promise<SiteRecord[]> {
  const response = await apiClient.get<unknown>("/sites");
  return extractRecords(response.data, "Sites").map(parseSite);
}

export async function getSiteClients(): Promise<SiteClientOption[]> {
  const response = await apiClient.get<unknown>("/clients");
  return extractRecords(response.data, "Clients").map((value, index) => {
    if (!isApiRecord(value)) {
      throw new Error(`Client response contains an invalid record at ${index + 1}.`);
    }
    const id = firstText(value, ["clientId", "client_id", "id"]);
    const name = firstText(value, ["clientName", "client_name", "name"]);
    if (!id || !name) {
      throw new Error(
        `Client response record ${index + 1} is missing its ID or name.`,
      );
    }
    return { id, name };
  });
}

export async function getCurrentCompanyId(): Promise<string> {
  const response = await apiClient.get<AuthUser>("/auth/me");
  const companyId = response.data.companyId?.trim();
  if (!companyId) {
    throw new Error("Your account is not associated with a company.");
  }
  return companyId;
}

export async function createSite(site: SiteRequest): Promise<SiteRecord> {
  const response = await apiClient.post<unknown>("/sites", site);
  return parseSite(response.data);
}

export async function updateSite(
  siteId: string,
  site: SiteRequest,
): Promise<SiteRecord> {
  const response = await apiClient.put<unknown>(
    `/sites/${encodeURIComponent(siteId)}`,
    site,
  );
  return parseSite(response.data);
}

export async function deleteSite(siteId: string): Promise<void> {
  await apiClient.delete(`/sites/${encodeURIComponent(siteId)}`);
}
