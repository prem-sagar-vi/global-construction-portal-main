import { ArrowLeft, Save } from "lucide-react";
import type { SubmitEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { Button, buttonVariants } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GlobalLoader } from "@/components/common/GlobalLoader";
import {
  createEmployee,
  getEmployeeLookups,
  getEmployees,
  updateEmployee,
  type EmployeeLookupOption,
  type EmployeeLookups,
} from "../api/employees-api";
import type { Employee, EmployeeStatus } from "../types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function EmployeeCreatePage() {
  const navigate = useNavigate();
  const { employeeId } = useParams();
  const isEditing = Boolean(employeeId);
  const [existingEmployee, setExistingEmployee] = useState<Employee | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [lookups, setLookups] = useState<EmployeeLookups>({
    companies: [],
    departments: [],
    designations: [],
  });
  const [isLoadingLookups, setIsLoadingLookups] = useState(true);
  const [lookupError, setLookupError] = useState("");
  const [lookupRetry, setLookupRetry] = useState(0);
  const [selectionOverrides, setSelectionOverrides] = useState<{
    companyId: string;
    departmentId: string;
    designationId: string;
  } | null>(null);

  useEffect(() => {
    let isCurrent = true;

    getEmployeeLookups()
      .then((result) => {
        if (isCurrent) setLookups(result);
      })
      .catch(() => {
        if (isCurrent) {
          setLookupError(
            "Could not load companies, departments, or designations. Check the connection and retry.",
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoadingLookups(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [lookupRetry]);

  useEffect(() => {
    if (!employeeId) return;

    let isCurrent = true;
    getEmployees()
      .then((result) => {
        if (isCurrent) {
          setExistingEmployee(
            result.find((employee) => employee.id === employeeId) ?? null,
          );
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

  const companyId =
    selectionOverrides?.companyId ?? existingEmployee?.companyId ?? "";
  const departmentId =
    selectionOverrides?.departmentId ??
    (existingEmployee?.department === "—"
      ? ""
      : existingEmployee?.department ?? "");
  const designationId =
    selectionOverrides?.designationId ??
    (existingEmployee?.designation === "—"
      ? ""
      : existingEmployee?.designation ?? "");

  const filteredDepartments = lookups.departments.filter(
    (department) => !department.companyId || department.companyId === companyId,
  );
  const filteredDesignations = lookups.designations.filter((designation) => {
    const companyMatches =
      !designation.companyId || designation.companyId === companyId;
    const departmentMatches =
      !designation.departmentId ||
      !departmentId ||
      designation.departmentId === departmentId;
    return companyMatches && departmentMatches;
  });

  function handleCompanyChange(value: string) {
    setSelectionOverrides({
      companyId: value,
      departmentId: "",
      designationId: "",
    });
  }

  function handleDepartmentChange(value: string) {
    setSelectionOverrides({
      companyId,
      departmentId: value,
      designationId: "",
    });
  }

  function handleDesignationChange(value: string) {
    setSelectionOverrides({
      companyId,
      departmentId,
      designationId: value,
    });
  }

  function lookupLabel(
    options: EmployeeLookupOption[],
    value: string,
    placeholder: string,
  ) {
    const option = options.find((item) => item.id === value);
    return option ? `${option.label} (${option.id})` : placeholder;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    if (!companyId) {
      setSubmitError("Please select a company.");
      setIsSubmitting(false);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const getValue = (name: string) => {
      const value = formData.get(name);
      return typeof value === "string" ? value.trim() : "";
    };

    const siteId = getValue("siteId");
    const genderOptions = ["MALE", "FEMALE", "OTHER"] as const;
    const gender =
      genderOptions.find((option) => option === getValue("gender")) ?? "MALE";
    const maritalStatusOptions = [
      "SINGLE",
      "MARRIED",
      "DIVORCED",
      "WIDOWED",
      "OTHER",
    ] as const;
    const maritalStatus =
      maritalStatusOptions.find(
        (option) => option === getValue("maritalStatus"),
      ) ?? "OTHER";
    const statusOptions: EmployeeStatus[] = [
      "ACTIVE",
      "INACTIVE",
      "ON_LEAVE",
      "TERMINATED",
    ];
    const status =
      statusOptions.find((option) => option === getValue("status")) ?? "ACTIVE";
    const employeeCode = getValue("employeeCode") || `GC-${Date.now()}`;
    const employeeData: Omit<Employee, "id"> = {
      employeeCode,
      firstName: getValue("firstName"),
      middleName: getValue("middleName") || undefined,
      lastName: getValue("lastName"),
      fatherName: getValue("fatherName"),
      dob: getValue("dob"),
      gender,
      maritalStatus,
      mobile: getValue("mobile"),
      designation: designationId,
      department: departmentId,
      category: getValue("category"),
      skill: getValue("skill"),
      siteId,
      siteName:
        siteId === "site-001"
          ? "ULTRA TECH CEMENT LIMITED"
          : siteId === "site-002"
            ? "ULTRA TECH CEMENT LIMITED SUPPLY"
            : "",
      dateOfJoining:
        getValue("dateOfJoining") || new Date().toISOString().slice(0, 10),
      dateOfTermination: getValue("dateOfTermination") || undefined,
      companyId,
      billableStatus: getValue("billableStatus") || undefined,
      bloodGroup: getValue("bloodGroup") || undefined,
      gatePassNo: getValue("gatePassNo") || undefined,
      aadhaarNo: getValue("aadhaarNo") || undefined,
      panNo: getValue("panNo") || undefined,
      uanNo: getValue("uanNo") || undefined,
      pfAccountNo: getValue("pfAccountNo") || undefined,
      esicNo: getValue("esicNo") || undefined,
      bankName: getValue("bankName") || undefined,
      accountNo: getValue("accountNo") || undefined,
      ifscCode: getValue("ifscCode") || undefined,
      status,
    };

    try {
      if (existingEmployee) {
        await updateEmployee({ ...existingEmployee, ...employeeData });
      } else {
        await createEmployee(employeeData);
      }
      navigate("/app/employees");
    } catch {
      setSubmitError(
        "Could not save employee. Check the connection and retry.",
      );
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <GlobalLoader label="Loading employee" detail="Preparing the edit form" />
    );
  }

  if (loadError || (isEditing && !existingEmployee)) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">
          {loadError
            ? "Could not load employee details."
            : "Employee not found."}
        </p>
        <Link
          to="/app/employees"
          className={buttonVariants({ variant: "outline" })}
        >
          Back to Employees
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/app/employees"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label="Back to employees"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div>
          <h1 className="text-2xl font-semibold">
            {isEditing ? "Edit Employee" : "Add Employee"}
          </h1>

          <p className="text-sm text-muted-foreground">
            {isEditing
              ? "Update employee master information."
              : "Create a new employee master record."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {submitError && (
          <p role="alert" className="text-sm text-red-700">
            {submitError}
          </p>
        )}
        {lookupError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>{lookupError}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsLoadingLookups(true);
                setLookupError("");
                setLookupRetry((count) => count + 1);
              }}
            >
              Retry
            </Button>
          </div>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Employee Code
              </label>

              <Input
                name="employeeCode"
                placeholder="GC-0013"
                defaultValue={existingEmployee?.employeeCode}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                First Name
              </label>

              <Input
                name="firstName"
                placeholder="First name"
                defaultValue={existingEmployee?.firstName}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Middle Name
              </label>

              <Input
                name="middleName"
                placeholder="Middle name"
                defaultValue={existingEmployee?.middleName}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Last Name
              </label>

              <Input
                name="lastName"
                placeholder="Last name"
                defaultValue={existingEmployee?.lastName}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Father's / Relation Name
              </label>

              <Input
                name="fatherName"
                placeholder="Father's name"
                defaultValue={existingEmployee?.fatherName}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Date of Birth
              </label>

              <Input
                name="dob"
                type="date"
                defaultValue={existingEmployee?.dob}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Gender</label>

              <Select
                name="gender"
                defaultValue={existingEmployee?.gender ?? "MALE"}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {existingEmployee?.gender === "FEMALE"
                      ? "Female"
                      : existingEmployee?.gender === "OTHER"
                        ? "Other"
                        : "Male"}
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Marital Status
              </label>

              <Select
                name="maritalStatus"
                defaultValue={existingEmployee?.maritalStatus ?? "OTHER"}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {existingEmployee?.maritalStatus === "SINGLE"
                      ? "Single"
                      : existingEmployee?.maritalStatus === "MARRIED"
                        ? "Married"
                        : existingEmployee?.maritalStatus === "DIVORCED"
                          ? "Divorced"
                          : existingEmployee?.maritalStatus === "WIDOWED"
                            ? "Widowed"
                            : "Other"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SINGLE">Single</SelectItem>
                  <SelectItem value="MARRIED">Married</SelectItem>
                  <SelectItem value="DIVORCED">Divorced</SelectItem>
                  <SelectItem value="WIDOWED">Widowed</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Blood Group
              </label>

              <Select
                name="bloodGroup"
                defaultValue={toBloodGroupCode(existingEmployee?.bloodGroup)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select blood group">
                    {formatBloodGroupLabel(existingEmployee?.bloodGroup)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A_POSITIVE">A+</SelectItem>
                  <SelectItem value="A_NEGATIVE">A-</SelectItem>
                  <SelectItem value="B_POSITIVE">B+</SelectItem>
                  <SelectItem value="B_NEGATIVE">B-</SelectItem>
                  <SelectItem value="AB_POSITIVE">AB+</SelectItem>
                  <SelectItem value="AB_NEGATIVE">AB-</SelectItem>
                  <SelectItem value="O_POSITIVE">O+</SelectItem>
                  <SelectItem value="O_NEGATIVE">O-</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Mobile</label>

              <Input
                name="mobile"
                placeholder="10 digit mobile number"
                maxLength={10}
                defaultValue={existingEmployee?.mobile}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Employment Information</CardTitle>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {isEditing && (
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Employee ID
                </label>
                <Input
                  value={existingEmployee?.apiEmployeeId ?? employeeId}
                  readOnly
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium">
                Company <span className="text-red-600">*</span>
              </label>
              <Select
                name="companyId"
                value={companyId}
                onValueChange={(value) => handleCompanyChange(value ?? "")}
                disabled={isLoadingLookups || isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {lookupLabel(lookups.companies, companyId, "Select company")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {lookups.companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.label} ({company.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!isLoadingLookups &&
                !lookupError &&
                lookups.companies.length === 0 && (
                  <p className="mt-1 text-xs text-amber-700">
                    No companies are available from the server.
                  </p>
                )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Date of Joining
              </label>

              <Input
                name="dateOfJoining"
                type="date"
                defaultValue={existingEmployee?.dateOfJoining}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Designation
              </label>
              <Select
                name="designation"
                value={designationId}
                onValueChange={(value) =>
                  handleDesignationChange(value ?? "")
                }
                disabled={!companyId || isLoadingLookups || isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {lookupLabel(
                      filteredDesignations,
                      designationId,
                      "Select designation",
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {filteredDesignations.map((designation) => (
                    <SelectItem key={designation.id} value={designation.id}>
                      {designation.label} ({designation.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Department
              </label>
              <Select
                name="department"
                value={departmentId}
                onValueChange={(value) => handleDepartmentChange(value ?? "")}
                disabled={!companyId || isLoadingLookups || isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {lookupLabel(
                      filteredDepartments,
                      departmentId,
                      "Select department",
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {filteredDepartments.map((department) => (
                    <SelectItem key={department.id} value={department.id}>
                      {department.label} ({department.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Grade</label>
              <Input
                name="category"
                defaultValue={existingEmployee?.category}
                placeholder="Grade"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Billable Status
              </label>
              <Select
                name="billableStatus"
                defaultValue={existingEmployee?.billableStatus ?? "BILLABLE"}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {existingEmployee?.billableStatus === "NON_BILLABLE"
                      ? "Non-billable"
                      : "Billable"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BILLABLE">Billable</SelectItem>
                  <SelectItem value="NON_BILLABLE">Non-billable</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Gate Pass Number
              </label>
              <Input
                name="gatePassNo"
                defaultValue={existingEmployee?.gatePassNo}
                placeholder="Gate pass number"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Termination Date
              </label>
              <Input
                name="dateOfTermination"
                type="date"
                defaultValue={existingEmployee?.dateOfTermination}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Status</label>
              <Select
                name="status"
                defaultValue={existingEmployee?.status ?? "ACTIVE"}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {existingEmployee?.status === "INACTIVE"
                      ? "Inactive"
                      : existingEmployee?.status === "ON_LEAVE"
                        ? "On Leave"
                      : existingEmployee?.status === "TERMINATED"
                        ? "Terminated"
                        : "Active"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="ON_LEAVE">On Leave</SelectItem>
                  <SelectItem value="TERMINATED">Terminated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {isEditing && (
          <Card>
            <CardHeader>
              <CardTitle>Record Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Created
                </label>
                <Input
                  value={formatDateTime(existingEmployee?.createdAt)}
                  readOnly
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Last Updated
                </label>
                <Input
                  value={formatDateTime(existingEmployee?.updatedAt)}
                  readOnly
                />
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end gap-3">
          <Link
            to="/app/employees"
            className={buttonVariants({ variant: "outline" })}
          >
            Cancel
          </Link>

          <Button
            type="submit"
            disabled={isSubmitting || isLoadingLookups || Boolean(lookupError)}
            className="bg-[#3E8828] hover:bg-[#347321]"
          >
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Update Employee"
                : "Save Employee"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function toBloodGroupCode(value?: string) {
  if (!value) return undefined;
  if (/^(AB|A|B|O)_(POSITIVE|NEGATIVE)$/.test(value)) return value;
  if (value.endsWith("+")) return `${value.slice(0, -1)}_POSITIVE`;
  if (value.endsWith("-")) return `${value.slice(0, -1)}_NEGATIVE`;
  return value.replaceAll(" ", "_").toUpperCase();
}

function formatBloodGroupLabel(value?: string) {
  const code = toBloodGroupCode(value);
  return code
    ?.replace("_POSITIVE", "+")
    .replace("_NEGATIVE", "-");
}

function formatDateTime(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
