import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import axios from "axios";

import { GlobalLoader } from "@/components/common/GlobalLoader";
import { apiClient } from "@/lib/api-client";
import type { AuthUser } from "./types/auth-user";

function isAdmin(user: AuthUser) {
  return user.roles?.some(
    (role) => role.replace(/^ROLE_/i, "").toUpperCase() === "ADMIN",
  );
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === "string") return data;
    if (typeof data === "object" && data !== null && "message" in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === "string") return message;
    }
    return error.message;
  }

  return error instanceof Error ? error.message : "Could not verify access.";
}

export default function AdminRoute() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    apiClient
      .get<AuthUser>("/auth/me")
      .then((response) => {
        if (active) setUser(response.data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  if (loading) return <GlobalLoader label="Verifying administrator access" />;

  if (error) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">
          Could not verify administrator access: {error}
        </p>
        <button
          type="button"
          className="text-sm font-medium text-[#3E8828] underline"
          onClick={() => {
            setLoading(true);
            setError("");
            setRetryCount((count) => count + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!user || !isAdmin(user)) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <Outlet />;
}
