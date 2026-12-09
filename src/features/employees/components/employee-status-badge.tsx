import { Badge } from "../../../components/ui/badge";
import type { EmployeeStatus } from "../types";

interface EmployeeStatusBadgeProps {
  status: EmployeeStatus;
}

export function EmployeeStatusBadge({
  status,
}: EmployeeStatusBadgeProps) {
  if (status === "ACTIVE") {
    return (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
        Active
      </Badge>
    );
  }

  if (status === "INACTIVE") {
    return (
      <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
        Inactive
      </Badge>
    );
  }

  if (status === "ON_LEAVE") {
    return (
      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
        On Leave
      </Badge>
    );
  }

  return (
    <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
      Terminated
    </Badge>
  );
}