import axios from "axios";

import { apiClient } from "@/lib/api-client";

export type UserRole = "ADMIN" | "SUPERVISOR";

export interface UserDetails {
  userId: string | null;
  username: string;
  email: string;
  fullName: string | null;
  companyId: string | null;
  employeeId: string | null;
  role: string;
  profilePicUrl: string | null;
  enabled: boolean | null;
  accountNonLocked: boolean | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UserWriteRequest {
  username: string;
  email: string;
  fullName: string;
  companyId: string | null;
  employeeId: string | null;
  role: string;
  profilePicUrl?: string | null;
}

export interface CreateUserRequest extends UserWriteRequest {
  password: string;
}

type ApiRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstText(record: ApiRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return null;
}

function parseUser(value: unknown): UserDetails {
  if (!isRecord(value)) {
    throw new Error("User response contains an invalid record.");
  }

  const userId = firstText(value, ["userId", "user_id", "id"]);
  const username = firstText(value, ["username", "userName"]);
  const email = firstText(value, ["email"]);
  const roles = Array.isArray(value.roles)
    ? value.roles.filter((role): role is string => typeof role === "string")
    : [];
  const role =
    firstText(value, ["role"]) ??
    roles.map((item) => item.replace(/^ROLE_/i, "")).join(", ");

  if (!username || !email) {
    throw new Error("User response is missing required account details.");
  }

  return {
    userId,
    username,
    email,
    fullName: firstText(value, ["fullName", "full_name"]),
    companyId: firstText(value, ["companyId", "company_id"]),
    employeeId: firstText(value, ["employeeId", "employee_id"]),
    role: role.replace(/^ROLE_/i, ""),
    profilePicUrl: firstText(value, ["profilePicUrl", "profile_pic_url"]),
    enabled: typeof value.enabled === "boolean" ? value.enabled : null,
    accountNonLocked:
      typeof value.accountNonLocked === "boolean"
        ? value.accountNonLocked
        : null,
    createdAt: firstText(value, ["createdAt", "created_at"]),
    updatedAt: firstText(value, ["updatedAt", "updated_at"]),
  };
}

function extractUsers(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) {
    throw new Error("Users response was not a list.");
  }

  for (const key of ["data", "users", "items", "content"]) {
    const value = payload[key];
    if (Array.isArray(value)) return value;
    if (isRecord(value)) {
      for (const nestedKey of ["users", "items", "content"]) {
        if (Array.isArray(value[nestedKey])) return value[nestedKey];
      }
    }
  }

  throw new Error("Users response was not a list.");
}

function unwrapUser(payload: unknown): unknown {
  if (isRecord(payload) && isRecord(payload.data)) return payload.data;
  return payload;
}

export function getUserApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === "string") return data;
    if (isRecord(data)) {
      if (typeof data.message === "string") return data.message;
      if (typeof data.error === "string") return data.error;
    }
    return error.message;
  }

  return error instanceof Error ? error.message : "The user request failed.";
}

export async function getUsers(): Promise<UserDetails[]> {
  const response = await apiClient.get<unknown>("users");
  return extractUsers(response.data).map(parseUser);
}

export async function getUser(userId: string): Promise<UserDetails> {
  if (!userId.trim()) {
    throw new Error("User ID is required to load user details.");
  }

  const response = await apiClient.get<unknown>(
    `/users/${encodeURIComponent(userId)}`,
  );
  return parseUser(unwrapUser(response.data));
}

export async function createUser(request: CreateUserRequest): Promise<void> {
  await apiClient.post("/users", request);
}

export async function replaceUser(
  userId: string,
  request: UserWriteRequest,
): Promise<void> {
  await apiClient.put(`/users/${encodeURIComponent(userId)}`, request);
}

export async function patchUser(
  userId: string,
  request: Partial<UserWriteRequest>,
): Promise<void> {
  await apiClient.patch(`/users/${encodeURIComponent(userId)}`, request);
}

export async function deleteUser(userId: string): Promise<void> {
  await apiClient.delete(`/users/${encodeURIComponent(userId)}`);
}
