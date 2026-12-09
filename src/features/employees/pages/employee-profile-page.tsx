import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CreditCard,
  FileText,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { buttonVariants } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Separator } from "../../../components/ui/separator";

import { GlobalLoader } from "@/components/common/GlobalLoader";
import { deleteEmployee, getEmployees } from "../api/employees-api";
import { EmployeeStatusBadge } from "../components/employee-status-badge";
import { getEmployeeFullName, type Employee } from "../types";

export function EmployeeProfilePage() {
  const { employeeId } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete() {
    if (!employee || isDeleting) return;

    const confirmed = window.confirm(
      `Delete ${getEmployeeFullName(employee)}? This action cannot be undone.`,
    );
    if (!confirmed) return;

    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteEmployee(employee.id);
      navigate("/app/employees", { replace: true });
    } catch {
      setDeleteError("Could not delete employee. Check the connection and retry.");
      setIsDeleting(false);
    }
  }

  useEffect(() => {
    let isCurrent = true;

    getEmployees()
      .then((result) => {
        if (isCurrent) {
          setEmployee(result.find((item) => item.id === employeeId) ?? null);
        }
      })
      .catch(() => {
        if (isCurrent) setLoadError(true);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [employeeId]);

  if (isLoading) {
    return (
      <GlobalLoader
        label="Loading employee"
        detail="Retrieving employee details"
      />
    );
  }

  if (loadError) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">Could not load employee details.</p>
        <Link
          to="/app/employees"
          className={buttonVariants({ variant: "outline" })}
        >
          Back to Employees
        </Link>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="space-y-4">
        <Link
          to="/app/employees"
          className={buttonVariants({ variant: "ghost" })}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Employees
        </Link>

        <Card>
          <CardContent className="flex min-h-[300px] items-center justify-center">
            <div className="text-center">
              <h2 className="font-semibold">Employee not found</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                The requested employee does not exist.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const fullName = getEmployeeFullName(employee);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/app/employees"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label="Back to employees"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">{fullName}</h1>

            <EmployeeStatusBadge status={employee.status} />
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            {employee.employeeCode} · {employee.designation}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/app/employees/${employee.id}/edit`}
            className={buttonVariants({ variant: "outline" })}
          >
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className={buttonVariants({ variant: "destructive" })}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {deleteError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {deleteError}
        </div>
      )}

      {/* Employee summary */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-6 md:flex-row">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#E8F3E3]">
              <User className="h-9 w-9 text-[#3E8828]" />
            </div>

            <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Designation</p>
                <p className="mt-1 font-medium">{employee.designation}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Department</p>
                <p className="mt-1 font-medium">{employee.department}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Site / Plant</p>
                <p className="mt-1 font-medium">{employee.siteName}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Mobile</p>
                <p className="mt-1 font-medium">{employee.mobile}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main information */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-[#3E8828]" />
              Personal Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <InfoRow label="Full Name" value={fullName} />

            <Separator />

            <InfoRow
              label="Father / Relation Name"
              value={employee.fatherName}
            />

            <Separator />

            <InfoRow label="Date of Birth" value={formatDate(employee.dob)} />

            <Separator />

            <InfoRow label="Gender" value={employee.gender} />

            <Separator />

            <InfoRow label="Marital Status" value={employee.maritalStatus} />

            <Separator />

            <InfoRow label="Blood Group" value={employee.bloodGroup ?? "—"} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#3E8828]" />
              Employment Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <InfoRow label="Employee Code" value={employee.employeeCode} />

            <Separator />

            <InfoRow
              label="Employee ID"
              value={employee.apiEmployeeId ?? employee.id}
            />

            <Separator />

            <InfoRow
              label="Date of Joining"
              value={formatDate(employee.dateOfJoining)}
            />

            <Separator />

            <InfoRow label="Designation ID" value={employee.designation} />

            <Separator />

            <InfoRow label="Department ID" value={employee.department} />

            <Separator />

            <InfoRow label="Grade" value={employee.category} />

            <Separator />

            <InfoRow
              label="Billable status"
              value={employee.billableStatus ?? "—"}
            />

            <Separator />

            <InfoRow
              label="Gate pass number"
              value={employee.gatePassNo ?? "—"}
            />

            <Separator />

            <InfoRow
              label="Termination date"
              value={formatDate(employee.dateOfTermination)}
            />

            <Separator />

            <InfoRow
              label="Employment status"
              value={formatLabel(employee.status)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#3E8828]" />
              PF / ESIC / Statutory
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <InfoRow label="UAN Number" value={employee.uanNo ?? "—"} mono />

            <Separator />

            <InfoRow
              label="PF Account"
              value={employee.pfAccountNo ?? "—"}
              mono
            />

            <Separator />

            <InfoRow label="ESIC Number" value={employee.esicNo ?? "—"} mono />

            <Separator />

            <InfoRow label="PAN" value={employee.panNo ?? "—"} mono />

            <Separator />

            <InfoRow label="Aadhaar" value={employee.aadhaarNo ?? "—"} mono />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#3E8828]" />
              Bank Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <InfoRow label="Bank Name" value={employee.bankName ?? "—"} />

            <Separator />

            <InfoRow
              label="Account Number"
              value={employee.accountNo ?? "—"}
              mono
            />

            <Separator />

            <InfoRow label="IFSC Code" value={employee.ifscCode ?? "—"} mono />
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <Card>
        <CardHeader>
          <CardTitle>Employee Records</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <RecordLink
              icon={<CalendarDays className="h-5 w-5" />}
              title="Attendance"
              description="View attendance history"
              to={`/app/attendance?employee=${employee.id}`}
            />

            <RecordLink
              icon={<FileText className="h-5 w-5" />}
              title="Payroll"
              description="View salary and payroll"
              to={`/app/payroll?employee=${employee.id}`}
            />

            <RecordLink
              icon={<Phone className="h-5 w-5" />}
              title="Advances"
              description="View advance history"
              to={`/app/advances?employee=${employee.id}`}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#3E8828]" />
            Record Details
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <InfoRow label="Company ID" value={employee.companyId ?? "—"} mono />

          <Separator />

          <InfoRow
            label="Created"
            value={formatDate(employee.createdAt, true)}
          />

          <Separator />

          <InfoRow
            label="Last updated"
            value={formatDate(employee.updatedAt, true)}
          />
        </CardContent>
      </Card>
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
  mono?: boolean;
}

function InfoRow({ label, value, mono = false }: InfoRowProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>

      <span
        className={`text-right text-sm font-medium ${mono ? "font-mono" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function formatDate(value?: string, includeTime = false) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

interface RecordLinkProps {
  icon: ReactNode;
  title: string;
  description: string;
  to: string;
}

function RecordLink({ icon, title, description, to }: RecordLinkProps) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-lg border p-4 transition hover:border-[#3E8828] hover:bg-[#F6FAF4]"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F3E3] text-[#3E8828]">
        {icon}
      </div>

      <div>
        <p className="font-medium">{title}</p>

        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </Link>
  );
}
