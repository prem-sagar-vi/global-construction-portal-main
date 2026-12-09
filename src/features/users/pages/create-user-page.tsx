import { Link } from "react-router-dom";
import { useState, type FormEvent, type ReactNode } from "react";
import { UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createUser,
  getUserApiErrorMessage,
  type CreateUserRequest,
  type UserRole,
} from "../api/users-api";

export function CreateUserPage() {
  const [role, setRole] = useState<UserRole>("ADMIN");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const selectedRole = String(formData.get("role") ?? "ADMIN");
    const role: UserRole =
      selectedRole === "SUPERVISOR" ? "SUPERVISOR" : "ADMIN";
    const request: CreateUserRequest = {
      username: String(formData.get("username") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      fullName: String(formData.get("fullName") ?? "").trim(),
      companyId: String(formData.get("companyId") ?? "").trim(),
      employeeId: String(formData.get("employeeId") ?? "").trim() || null,
      role,
    };

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await createUser(request);
      setSuccess(`Created ${request.role.toLowerCase()} account for ${request.username}.`);
      form.reset();
      setRole("ADMIN");
    } catch (requestError) {
      setError(getUserApiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <UserPlus className="h-6 w-6 text-[#3E8828]" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Create user</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add an administrator or supervisor to your company.
          </p>
        </div>
      </div>

      <Link
        to="/app/users"
        className="inline-flex text-sm font-medium text-[#3E8828] hover:underline"
      >
        Back to user accounts
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>New account details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <Input name="fullName" autoComplete="name" required maxLength={150} />
              </Field>
              <Field label="Username">
                <Input
                  name="username"
                  autoComplete="username"
                  required
                  maxLength={100}
                />
              </Field>
              <Field label="Email">
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={150}
                />
              </Field>
              <Field label="Temporary password">
                <Input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                />
              </Field>
              <Field label="Company ID">
                <Input name="companyId" required maxLength={36} />
              </Field>
              <Field label="Employee ID (optional)">
                <Input name="employeeId" maxLength={36} />
              </Field>
              <Field label="Role">
                <select
                  name="role"
                  value={role}
                  onChange={(event) =>
                    setRole(
                      event.target.value === "SUPERVISOR"
                        ? "SUPERVISOR"
                        : "ADMIN",
                    )
                  }
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="ADMIN">Admin</option>
                  <option value="SUPERVISOR">Supervisor</option>
                </select>
              </Field>
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
                {success}
              </p>
            )}

            <Button type="submit" disabled={saving} className="bg-[#3E8828] hover:bg-[#347321]">
              {saving ? "Creating account..." : "Create account"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="space-y-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      {children}
    </label>
  );
}
