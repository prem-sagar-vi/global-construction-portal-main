import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  RefreshCw,
  Save,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlobalLoader } from "@/components/common/GlobalLoader";
import { Input } from "@/components/ui/input";
import {
  deleteUser,
  getUser,
  getUserApiErrorMessage,
  patchUser,
  replaceUser,
  type UserDetails,
  type UserWriteRequest,
} from "../api/users-api";

type EditableUser = Omit<UserWriteRequest, "companyId" | "employeeId"> & {
  companyId: string;
  employeeId: string;
  profilePicUrl: string;
};

function isUserDetails(value: unknown): value is UserDetails {
  if (typeof value !== "object" || value === null) return false;

  const record = value as Record<string, unknown>;
  return (
    (typeof record.userId === "string" || record.userId === null) &&
    typeof record.username === "string" &&
    typeof record.email === "string" &&
    (typeof record.fullName === "string" || record.fullName === null) &&
    (typeof record.companyId === "string" || record.companyId === null) &&
    (typeof record.employeeId === "string" || record.employeeId === null) &&
    typeof record.role === "string" &&
    (typeof record.profilePicUrl === "string" || record.profilePicUrl === null) &&
    (typeof record.enabled === "boolean" || record.enabled === null) &&
    (typeof record.accountNonLocked === "boolean" ||
      record.accountNonLocked === null) &&
    (typeof record.createdAt === "string" || record.createdAt === null) &&
    (typeof record.updatedAt === "string" || record.updatedAt === null)
  );
}

function toEditableUser(user: UserDetails): EditableUser {
  return {
    username: user.username,
    email: user.email,
    fullName: user.fullName ?? "",
    companyId: user.companyId ?? "",
    employeeId: user.employeeId ?? "",
    role: user.role,
    profilePicUrl: user.profilePicUrl ?? "",
  };
}

function toWriteRequest(user: EditableUser): UserWriteRequest {
  return {
    username: user.username.trim(),
    email: user.email.trim(),
    fullName: user.fullName.trim(),
    companyId: user.companyId.trim() || null,
    employeeId: user.employeeId.trim() || null,
    role: user.role.trim(),
    profilePicUrl: user.profilePicUrl.trim() || null,
  };
}

export function UserDetailsPage() {
  const { userId = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isPreviewRoute = location.pathname.endsWith("/users/preview");
  const previewUser = isUserDetails(location.state?.user)
    ? location.state.user
    : null;
  const [user, setUser] = useState<UserDetails | null>(null);
  const [original, setOriginal] = useState<EditableUser | null>(null);
  const [draft, setDraft] = useState<EditableUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    if (isPreviewRoute) {
      if (previewUser) {
        const editable = toEditableUser(previewUser);
        setUser(previewUser);
        setOriginal(editable);
        setDraft(editable);
        setError("");
      } else {
        setError("This preview is no longer available. Return to the user list and select an account.");
      }
      setLoading(false);

      return () => {
        active = false;
      };
    }

    getUser(userId)
      .then((result) => {
        if (active) {
          const editable = toEditableUser(result);
          setUser(result);
          setOriginal(editable);
          setDraft(editable);
          setError("");
          setEditing(false);
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(getUserApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isPreviewRoute, previewUser, userId, retryCount]);

  function updateField<K extends keyof EditableUser>(
    key: K,
    value: EditableUser[K],
  ) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
    setMessage("");
  }

  async function save(method: "PUT" | "PATCH") {
    const targetUserId = user?.userId;
    if (
      !targetUserId ||
      !draft ||
      !original ||
      saving
    ) {
      return;
    }

    const fullRequest = toWriteRequest(draft);
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (method === "PUT") {
        await replaceUser(targetUserId, fullRequest);
      } else {
        const originalRequest = toWriteRequest(original);
        const changes: Partial<UserWriteRequest> = {};

        if (fullRequest.username !== originalRequest.username) {
          changes.username = fullRequest.username;
        }
        if (fullRequest.email !== originalRequest.email) {
          changes.email = fullRequest.email;
        }
        if (fullRequest.fullName !== originalRequest.fullName) {
          changes.fullName = fullRequest.fullName;
        }
        if (fullRequest.companyId !== originalRequest.companyId) {
          changes.companyId = fullRequest.companyId;
        }
        if (fullRequest.employeeId !== originalRequest.employeeId) {
          changes.employeeId = fullRequest.employeeId;
        }
        if (fullRequest.role !== originalRequest.role) {
          changes.role = fullRequest.role;
        }
        if (fullRequest.profilePicUrl !== originalRequest.profilePicUrl) {
          changes.profilePicUrl = fullRequest.profilePicUrl;
        }

        if (Object.keys(changes).length === 0) {
          setMessage("There are no changes to save.");
          return;
        }

        await patchUser(targetUserId, changes);
      }

      const updatedUser = await getUser(targetUserId);
      const updatedDraft = toEditableUser(updatedUser);
      setUser(updatedUser);
      setOriginal(updatedDraft);
      setDraft(updatedDraft);
      setEditing(false);
      setMessage(method === "PUT" ? "User replaced successfully." : "Changes saved successfully.");
    } catch (requestError) {
      setError(getUserApiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!user?.userId || deleting) return;
    if (
      !window.confirm(
        `Delete the account for ${user.username}? This action cannot be undone.`,
      )
    ) {
      return;
    }

    setDeleting(true);
    setError("");
    try {
      await deleteUser(user.userId);
      navigate("/app/users", { replace: true });
    } catch (requestError: unknown) {
      setError(getUserApiErrorMessage(requestError));
      setDeleting(false);
    }
  }

  if (loading) return <GlobalLoader label="Loading user details" />;

  if (error && !user) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">
          {isPreviewRoute ? error : `Could not load user: ${error}`}
        </p>
        <Link
          to="/app/users"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#347321] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Link>
        <Button
          variant="outline"
          hidden={isPreviewRoute}
          onClick={() => {
            setLoading(true);
            setError("");
            setRetryCount((count) => count + 1);
          }}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Retry
        </Button>
      </div>
    );
  }

  if (!user || !draft) return null;
  const canOperate = Boolean(user.userId);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/app/users"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#347321]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to users
      </Link>

      <div className="flex items-center gap-3">
        <UserRound className="h-6 w-6 text-[#3E8828]" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {editing ? "Edit user" : user.fullName || user.username}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Account ID: {user.userId ?? "Unavailable"}. Passwords are never
            displayed here.
          </p>
        </div>
        {!editing && (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!canOperate || deleting}
              title={
                !canOperate
                  ? "The API did not return this user's ID."
                  : "Edit user"
              }
              onClick={() => {
                setError("");
                setMessage("");
                setEditing(true);
              }}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!canOperate || deleting}
              title={
                !canOperate
                  ? "The API did not return this user's ID."
                  : "Delete user"
              }
              onClick={() => void handleDelete()}
              className="text-red-700 hover:text-red-800"
            >
              {deleting ? (
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        )}
      </div>

      {!canOperate && (
        <p
          role="status"
          className="rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          This account can be previewed, but Edit and Delete need a user ID from
          the API.
        </p>
      )}
      {error && user && (
        <p
          role="alert"
          className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700"
        >
          {message}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit account" : "Account preview"}</CardTitle>
        </CardHeader>
        <CardContent>
          {!editing ? (
            <div className="space-y-6">
              {user.profilePicUrl && (
                <img
                  src={user.profilePicUrl}
                  alt={`${user.username}'s profile`}
                  className="h-20 w-20 rounded-full object-cover"
                />
              )}
              <dl className="grid gap-5 sm:grid-cols-2">
                <Detail label="Full name" value={user.fullName} />
                <Detail label="Username" value={user.username} />
                <Detail label="Email" value={user.email} />
                <Detail label="Company ID" value={user.companyId} />
                <Detail label="Employee ID" value={user.employeeId} />
                <Detail label="Role" value={user.role} />
                <Detail
                  label="Account status"
                  value={
                    user.enabled === null
                      ? null
                      : user.enabled
                        ? "Enabled"
                        : "Disabled"
                  }
                />
                <Detail
                  label="Lock status"
                  value={
                    user.accountNonLocked === null
                      ? null
                      : user.accountNonLocked
                        ? "Unlocked"
                        : "Locked"
                  }
                />
                <Detail
                  label="Created"
                  value={formatTimestamp(user.createdAt)}
                />
                <Detail
                  label="Last updated"
                  value={formatTimestamp(user.updatedAt)}
                />
              </dl>
            </div>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void save("PUT");
              }}
              className="space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name">
                  <Input
                    value={draft.fullName}
                    onChange={(event) =>
                      updateField("fullName", event.target.value)
                    }
                    maxLength={150}
                  />
                </Field>
                <Field label="Username">
                  <Input
                    value={draft.username}
                    onChange={(event) =>
                      updateField("username", event.target.value)
                    }
                    required
                    maxLength={100}
                  />
                </Field>
                <Field label="Email">
                  <Input
                    type="email"
                    value={draft.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    required
                    maxLength={150}
                  />
                </Field>
                <Field label="Company ID">
                  <Input
                    value={draft.companyId}
                    onChange={(event) =>
                      updateField("companyId", event.target.value)
                    }
                    maxLength={36}
                  />
                </Field>
                <Field label="Employee ID">
                  <Input
                    value={draft.employeeId}
                    onChange={(event) =>
                      updateField("employeeId", event.target.value)
                    }
                    maxLength={36}
                  />
                </Field>
                <Field label="Role">
                  <Input
                    value={draft.role}
                    onChange={(event) => updateField("role", event.target.value)}
                    required
                    maxLength={50}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving || !canOperate}
                  onClick={() => void save("PATCH")}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? "Saving..." : "Save changed fields (PATCH)"}
                </Button>
                <Button
                  type="submit"
                  disabled={saving || !canOperate}
                  className="bg-[#3E8828] hover:bg-[#347321]"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? "Saving..." : "Replace all details (PUT)"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => {
                    if (original) setDraft(original);
                    setEditing(false);
                    setError("");
                    setMessage("");
                  }}
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium">{value || "—"}</dd>
    </div>
  );
}

function formatTimestamp(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="space-y-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      {children}
    </label>
  );
}
