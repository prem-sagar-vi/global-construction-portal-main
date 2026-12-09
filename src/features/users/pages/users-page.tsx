import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, RefreshCw, UserPlus, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GlobalLoader } from "@/components/common/GlobalLoader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  getUserApiErrorMessage,
  getUsers,
  type UserDetails,
} from "../api/users-api";

export function UsersPage() {
  const [users, setUsers] = useState<UserDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    getUsers()
      .then((result) => {
        if (active) {
          setUsers(result);
          setError("");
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
  }, [retryCount]);

  function openUserPreview(user: UserDetails) {
    if (user.userId) {
      navigate(`/app/users/${encodeURIComponent(user.userId)}`);
      return;
    }

    navigate("/app/users/preview", { state: { user } });
  }

  if (loading) return <GlobalLoader label="Loading user accounts" />;

  if (error) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">Could not load users: {error}</p>
        <Button
          variant="outline"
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-[#3E8828]" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">User accounts</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              View and manage administrator and supervisor accounts.
            </p>
          </div>
        </div>
        <Link
          to="/app/users/new"
          className="inline-flex h-10 items-center justify-center rounded-md bg-[#3E8828] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#347321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <UserPlus className="mr-2 h-4 w-4" />
            Create user
        </Link>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {users.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              No user accounts were found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User ID</TableHead>
                    <TableHead>Full name</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Company ID</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow
                      key={user.userId ?? user.email}
                      className="cursor-pointer"
                      tabIndex={0}
                      role="link"
                      aria-label={`Open ${user.username} account details`}
                      onClick={() => openUserPreview(user)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          openUserPreview(user);
                        }
                      }}
                    >
                      <TableCell className="font-mono text-xs">
                        {user.userId ?? "—"}
                      </TableCell>
                      <TableCell>{user.fullName || "—"}</TableCell>
                      <TableCell>{user.username}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.companyId || "—"}</TableCell>
                      <TableCell>{user.employeeId || "—"}</TableCell>
                      <TableCell>{user.role || "—"}</TableCell>
                      <TableCell>
                        {user.enabled === null
                          ? "—"
                          : user.enabled
                            ? "Enabled"
                            : "Disabled"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={(event) => {
                            event.stopPropagation();
                            openUserPreview(user);
                          }}
                          title="Open user details"
                          aria-label={`Open details for ${user.username}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
