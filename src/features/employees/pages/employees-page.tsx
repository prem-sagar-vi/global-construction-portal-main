import { useEffect, useMemo, useState } from "react";
import { Plus, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonVariants } from "../../../components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GlobalLoader } from "@/components/common/GlobalLoader";

import { getEmployees } from "../api/employees-api";
import { EmployeeFilters } from "../components/employee-filters";
import { EmployeeTable } from "../components/employee-table";
import { getEmployeeFullName, type Employee } from "../types";

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [search, setSearch] = useState("");
  const [designation, setDesignation] = useState("ALL");
  const [department, setDepartment] = useState("ALL");
  const [site, setSite] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  useEffect(() => {
    let isCurrent = true;

    getEmployees()
      .then((result) => {
        if (isCurrent) setEmployees(result);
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
  }, [retryCount]);

  const filteredEmployees = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return employees.filter((employee) => {
      const fullName = getEmployeeFullName(employee).toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        fullName.includes(normalizedSearch) ||
        employee.employeeCode.toLowerCase().includes(normalizedSearch) ||
        employee.mobile.includes(normalizedSearch);

      const matchesDesignation =
        designation === "ALL" || employee.designation === designation;

      const matchesDepartment =
        department === "ALL" || employee.department === department;

      const matchesSite = site === "ALL" || employee.siteId === site;

      const matchesStatus = status === "ALL" || employee.status === status;

      return (
        matchesSearch &&
        matchesDesignation &&
        matchesDepartment &&
        matchesSite &&
        matchesStatus
      );
    });
  }, [employees, search, designation, department, site, status]);

  const designations = [
    ...new Set(employees.map((employee) => employee.designation)),
  ]
    .filter((value) => value && value !== "—")
    .sort();
  const departments = [
    ...new Set(employees.map((employee) => employee.department)),
  ]
    .filter((value) => value && value !== "—")
    .sort();
  const sites = [
    ...new Map(
      employees
        .filter((employee) => employee.siteId)
        .map((employee) => [employee.siteId, employee.siteName]),
    ),
  ].map(([id, name]) => ({ id, name }));

  const activeCount = employees.filter(
    (employee) => employee.status === "ACTIVE",
  ).length;

  const inactiveCount = employees.filter(
    (employee) => employee.status === "INACTIVE",
  ).length;

  const terminatedCount = employees.filter(
    (employee) => employee.status === "TERMINATED",
  ).length;

  function clearFilters() {
    setSearch("");
    setDesignation("ALL");
    setDepartment("ALL");
    setSite("ALL");
    setStatus("ALL");
  }

  if (isLoading) {
    return <GlobalLoader label="Loading employees" />;
  }

  if (loadError) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">Could not load employees.</p>
        <button
          type="button"
          className="text-sm font-medium text-[#3E8828] underline"
          onClick={() => {
            setLoadError(false);
            setIsLoading(true);
            setRetryCount((count) => count + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-[#3E8828]" />

            <h1 className="text-2xl font-semibold tracking-tight">Employees</h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage employee master data, employment details, statutory
            information and bank details.
          </p>
        </div>

        <Link
          to="/app/employees/new"
          className={buttonVariants({
            className: "bg-[#3E8828] hover:bg-[#347321]",
          })}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Employee
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Total Employees</p>

            <p className="mt-2 text-2xl font-semibold">{employees.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Active</p>

            <p className="mt-2 text-2xl font-semibold text-[#3E8828]">
              {activeCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Inactive</p>

            <p className="mt-2 text-2xl font-semibold text-yellow-600">
              {inactiveCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Terminated</p>

            <p className="mt-2 text-2xl font-semibold text-red-600">
              {terminatedCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <EmployeeFilters
        search={search}
        designation={designation}
        department={department}
        site={site}
        status={status}
        designations={designations}
        departments={departments}
        sites={sites}
        onSearchChange={setSearch}
        onDesignationChange={setDesignation}
        onDepartmentChange={setDepartment}
        onSiteChange={setSite}
        onStatusChange={setStatus}
        onClear={clearFilters}
      />

      {/* Result count */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Employee List</p>

          <p className="text-xs text-muted-foreground">
            Showing {filteredEmployees.length} of {employees.length} employees
          </p>
        </div>
      </div>

      {/* Table */}
      <EmployeeTable employees={filteredEmployees} />
    </div>
  );
}
