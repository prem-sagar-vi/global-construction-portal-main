import { Search, X } from "lucide-react";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";

interface EmployeeFiltersProps {
  search: string;
  designation: string;
  department: string;
  site: string;
  status: string;
  designations: string[];
  departments: string[];
  sites: { id: string; name: string }[];

  onSearchChange: (value: string) => void;
  onDesignationChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
  onSiteChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClear: () => void;
}

export function EmployeeFilters({
  search,
  designation,
  department,
  site,
  status,
  designations,
  departments,
  sites,
  onSearchChange,
  onDesignationChange,
  onDepartmentChange,
  onSiteChange,
  onStatusChange,
  onClear,
}: EmployeeFiltersProps) {
  const hasFilters =
    search ||
    designation !== "ALL" ||
    department !== "ALL" ||
    site !== "ALL" ||
    status !== "ALL";

  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search name, code or mobile..."
            className="pl-9"
          />
        </div>

        <Select
          value={designation}
          onValueChange={(value) => onDesignationChange(value ?? "ALL")}
        >
          <SelectTrigger className="w-full">
            <SelectValue className="truncate">
              {designation === "ALL" ? "All Designations" : designation}
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">All Designations</SelectItem>
            {designations.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={department}
          onValueChange={(value) => onDepartmentChange(value ?? "ALL")}
        >
          <SelectTrigger className="w-full">
            <SelectValue className="truncate">
              {department === "ALL" ? "All Departments" : department}
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">All Departments</SelectItem>
            {departments.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={site}
          onValueChange={(value) => onSiteChange(value ?? "ALL")}
        >
          <SelectTrigger className="w-full">
            <SelectValue className="truncate">
              {site === "ALL"
                ? "All Sites"
                : (sites.find((value) => value.id === site)?.name ?? site)}
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">All Sites</SelectItem>
            {sites.map((value) => (
              <SelectItem key={value.id} value={value.id}>
                {value.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Select
          value={status}
          onValueChange={(value) => onStatusChange(value ?? "ALL")}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue>
              {status === "ALL"
                ? "All Statuses"
                : status === "ACTIVE"
                  ? "Active"
                  : status === "INACTIVE"
                    ? "Inactive"
                    : status === "ON_LEAVE"
                      ? "On Leave"
                      : "Terminated"}
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
            <SelectItem value="ON_LEAVE">On Leave</SelectItem>
            <SelectItem value="TERMINATED">Terminated</SelectItem>
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={onClear}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
