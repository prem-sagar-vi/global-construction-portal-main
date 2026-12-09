import { Eye, Pencil } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonVariants } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";

import { getEmployeeFullName, type Employee } from "../types";
import { EmployeeStatusBadge } from "./employee-status-badge";

interface EmployeeTableProps {
  employees: Employee[];
}

function formatDate(date: string) {
  if (!date || Number.isNaN(new Date(date).getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function EmployeeTable({ employees }: EmployeeTableProps) {
  if (employees.length === 0) {
    return (
      <Card>
        <CardContent className="flex min-h-[280px] items-center justify-center">
          <div className="text-center">
            <p className="font-medium text-slate-800">No employees found</p>

            <p className="mt-1 text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Site / Plant</TableHead>
                <TableHead>DOJ</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>UAN</TableHead>
                <TableHead>ESIC</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div>
                      <Link
                        to={`/app/employees/${employee.id}`}
                        className="font-medium text-slate-900 hover:text-[#3E8828]"
                      >
                        {getEmployeeFullName(employee)}
                      </Link>

                      <p className="text-xs text-muted-foreground">
                        {employee.employeeCode}
                      </p>
                    </div>
                  </TableCell>

                  <TableCell>{employee.designation}</TableCell>

                  <TableCell>{employee.department}</TableCell>

                  <TableCell>
                    <div className="max-w-[220px] truncate">
                      {employee.siteName}
                    </div>
                  </TableCell>

                  <TableCell>{formatDate(employee.dateOfJoining)}</TableCell>

                  <TableCell>{employee.mobile}</TableCell>

                  <TableCell>
                    {employee.uanNo ? (
                      <span className="font-mono text-xs">
                        {employee.uanNo}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  <TableCell>
                    {employee.esicNo ? (
                      <span className="font-mono text-xs">
                        {employee.esicNo}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  <TableCell>
                    <EmployeeStatusBadge status={employee.status} />
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Link
                        to={`/app/employees/${employee.id}`}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "icon",
                        })}
                        title="View employee"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>

                      <Link
                        to={`/app/employees/${employee.id}/edit`}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "icon",
                        })}
                        title="Edit employee"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>

                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
